import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  appendReview,
  cardState,
  columnNames,
  ensureShare,
  insertCard,
  insertDeck,
  insertVariant,
  listDecks,
  migrate,
  openDatabase,
  pgColumnNames,
  saveCardState,
  shareByCode,
  variantsForDeck,
} from "../src/index";

describe("database", () => {
  it("uses the same column names on SQLite and Postgres schemas", () => {
    for (const table of [
      "users",
      "decks",
      "cards",
      "cardVariants",
      "cardStates",
      "reviewLogs",
    ] as const) {
      expect(columnNames(table)).toEqual(pgColumnNames(table));
    }
    expect(columnNames("cardStates")).toEqual(
      expect.arrayContaining([
        "fsrs_state",
        "stability",
        "difficulty",
        "due",
        "reps",
        "lapses",
      ]),
    );
    expect(columnNames("reviewLogs")).toEqual(
      expect.arrayContaining(["stability_after", "due_after", "state_after"]),
    );
    expect(columnNames("cardVariants")).toContain("payload");
    expect(columnNames("reviewLogs")).toEqual(
      expect.arrayContaining([
        "variant_id",
        "variant_kind",
        "confidence_phase",
        "auto_graded",
        "holdout",
      ]),
    );
  });

  it("stores a variant and a review", async () => {
    const url = process.env.DATABASE_URL?.startsWith("postgres")
      ? process.env.DATABASE_URL
      : `file:${path.join(mkdtempSync(path.join(tmpdir(), "fd-")), "test.db")}`;
    const db = openDatabase(url);
    await migrate(db);
    const deckId = await insertDeck(db, {
      title: "Ops",
      userId: null,
      deviceId: "device-1",
    });
    const cardId = await insertCard(db, {
      deckId,
      cardType: "basic",
      term: "cat",
      definition: "a small animal",
      snippet: null,
      language: null,
      position: 0,
      flagged: 0,
    });
    await insertVariant(db, {
      cardId,
      kind: "reverse",
      payload: '{"prompt":"a small animal"}',
    });
    await appendReview(db, {
      clientEventId: `event-${url.slice(0, 12)}`,
      cardId,
      deckId,
      userId: null,
      deviceId: "device-1",
      reviewedAt: Date.now(),
      swipe: "right",
      confidence: 4,
      grade: 3,
      mode: "swipe",
      elapsedMs: 1200,
      stabilityBefore: 1,
      difficultyBefore: 5,
      dueBefore: 10,
      retrievability: 0.9,
      stateBefore: "New",
      stabilityAfter: 2,
      difficultyAfter: 5,
      dueAfter: 20,
      stateAfter: "Review",
      countsForSchedule: 1,
      revertsId: null,
      variantId: null,
      variantKind: null,
      confidencePhase: "post",
      autoGraded: 0,
      holdout: 1,
    });
    const variants = await variantsForDeck(db, deckId);
    expect(variants[0]?.kind).toBe("reverse");
    const code = await ensureShare(db, deckId);
    expect(code).toHaveLength(8);
    expect((await shareByCode(db, code))?.title).toBe("Ops");
    expect(await listDecks(db, { userId: null, deviceId: "device-1" })).toHaveLength(1);
    await saveCardState(db, {
      ownerKey: "device:device-1",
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
      updatedAt: Date.now(),
    });
    expect((await cardState(db, "device:device-1", cardId))?.reps).toBe(1);
  });
});
