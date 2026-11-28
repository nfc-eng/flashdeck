import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import {
  appendReview,
  cardState,
  countOpen,
  ensureShare,
  gradesForAll,
  gradesForDevice,
  insertCard,
  insertDeck,
  listDecks,
  migrate,
  openDatabase,
  revokeShare,
  run,
  saveCardState,
  shareByCode,
  type AppDatabase,
  type ReviewInput,
} from "../src/index";

describe("deck lifecycle", () => {
  it("lists a user's decks and rotates a revoked share", async () => {
    const db = await fresh();
    const userId = `user-${crypto.randomUUID()}`;
    const deviceId = `device-${crypto.randomUUID()}`;
    const deckId = await insertDeck(db, { title: "Mine", userId, deviceId });
    await insertDeck(db, { title: "Theirs", userId: "someone-else", deviceId });
    const mine = await listDecks(db, { userId, deviceId: "unused" });
    expect(mine.map((deck) => deck.title)).toEqual(["Mine"]);
    const code = await ensureShare(db, deckId);
    expect(await ensureShare(db, deckId)).toBe(code);
    await countOpen(db, code);
    await revokeShare(db, code);
    expect(await ensureShare(db, deckId)).not.toBe(code);
    expect((await shareByCode(db, code))?.revoked_at).toEqual(expect.any(Number));
  });

  it("drops an undone review from the grade tables", async () => {
    const db = await fresh();
    const deviceId = `device-${crypto.randomUUID()}`;
    const deckId = await insertDeck(db, { title: "Grades", userId: null, deviceId });
    const cardId = await insertCard(db, card(deckId));
    const kept = await appendReview(
      db,
      review({ deckId, cardId, deviceId, clientEventId: "kept" }),
    );
    await appendReview(
      db,
      review({ deckId, cardId, deviceId, clientEventId: "undo", revertsId: kept }),
    );
    expect(await gradesForDevice(db, deviceId)).toEqual([]);
    const scored = await appendReview(
      db,
      review({ deckId, cardId, deviceId, clientEventId: "scored" }),
    );
    const grades = [{ variant_kind: null, grade: 3, holdout: 0 }];
    expect(await gradesForDevice(db, deviceId)).toEqual(grades);
    expect(
      await appendReview(
        db,
        review({ deckId, cardId, deviceId, clientEventId: "scored" }),
      ),
    ).toBe(scored);
    if (!process.env.DATABASE_URL?.startsWith("postgres")) {
      expect(await gradesForAll(db)).toEqual(grades);
    }
  });

  it("rebuilds an old card_states table and ignores a second migrate", async () => {
    const file = path.join(mkdtempSync(path.join(tmpdir(), "fd-")), "old.db");
    const db = openDatabase(`file:${file}`);
    await run(db, sql.raw("create table card_states (owner_key text, card_id text)"));
    await migrate(db);
    await migrate(db);
    const deckId = await insertDeck(db, {
      title: "Old",
      userId: null,
      deviceId: "old-device",
    });
    const cardId = await insertCard(db, card(deckId));
    await saveCardState(db, {
      ownerKey: "device:old-device",
      cardId,
      deckId,
      fsrsJson: "{}",
      fsrsState: "Review",
      stability: 2,
      difficulty: 5,
      due: 20,
      reps: 1,
      lapses: 0,
      successes: 1,
      updatedAt: 5,
    });
    expect((await cardState(db, "device:old-device", cardId))?.fsrs_state).toBe(
      "Review",
    );
  });
});

function card(deckId: string) {
  return {
    deckId,
    cardType: "basic",
    term: "tide",
    definition: "the rise and fall of the sea",
    snippet: null,
    language: null,
    position: 0,
    flagged: 0,
  };
}

function review(input: {
  deckId: string;
  cardId: string;
  deviceId: string;
  clientEventId: string;
  revertsId?: string;
}): ReviewInput {
  return {
    clientEventId: input.clientEventId,
    cardId: input.cardId,
    deckId: input.deckId,
    userId: null,
    deviceId: input.deviceId,
    reviewedAt: 10,
    swipe: "right",
    confidence: 4,
    grade: 3,
    mode: "swipe",
    elapsedMs: 20,
    stabilityBefore: null,
    difficultyBefore: null,
    dueBefore: null,
    retrievability: null,
    stateBefore: null,
    stabilityAfter: 2,
    difficultyAfter: 5,
    dueAfter: 30,
    stateAfter: "Review",
    countsForSchedule: 1,
    revertsId: input.revertsId ?? null,
    variantId: null,
    variantKind: null,
    confidencePhase: "post",
    autoGraded: 0,
    holdout: 0,
  };
}

async function fresh(): Promise<AppDatabase> {
  const url = process.env.DATABASE_URL?.startsWith("postgres")
    ? process.env.DATABASE_URL
    : `file:${path.join(mkdtempSync(path.join(tmpdir(), "fd-")), "test.db")}`;
  const db = openDatabase(url);
  await migrate(db);
  return db;
}
