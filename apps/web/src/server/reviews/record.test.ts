import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  cardState,
  gradesForDevice,
  insertCard,
  insertDeck,
  migrate,
  openDatabase,
  reviewByClientEvent,
  type AppDatabase,
} from "@flashdeck/db";
import { describe, expect, it } from "vitest";

import { buildStudy } from "../load-study";
import type { Identity } from "../owner";
import { reviewResponse } from "./http";
import { recordReview } from "./record";
import type { ReviewCommand } from "./command";

const now = Date.parse("2026-06-01T00:00:00.000Z");

describe("recordReview", () => {
  it("keeps a Good card out until its due time", async () => {
    const db = await freshDb();
    const owner = "device:due";
    const made = await makeCard(db, "due");
    const saved = await recordReview(
      db,
      command(made, { deviceId: "due", clientEventId: "evt-good" }),
    );
    const state = await cardState(db, owner, made.cardId);
    const logged = await reviewByClientEvent(db, "due", "evt-good");
    const soon = await buildStudy(db, made.deckId, null, studyAt(owner, now + 1000));
    const later = await buildStudy(
      db,
      made.deckId,
      null,
      studyAt(owner, now + 40 * 86400000),
    );
    expectScheduled({ state, logged, soon, later, cardId: made.cardId, saved });
  });

  it("grades Easy only after two prior recalls", async () => {
    const db = await freshDb();
    const made = await makeCard(db, "easy");
    await recordReview(
      db,
      command(made, { deviceId: "easy", clientEventId: "easy-1", confidence: 5 }),
    );
    await recordReview(
      db,
      command(made, {
        deviceId: "easy",
        clientEventId: "easy-2",
        confidence: 5,
        now: now + 1,
      }),
    );
    await recordReview(
      db,
      command(made, {
        deviceId: "easy",
        clientEventId: "easy-3",
        confidence: 5,
        now: now + 2,
      }),
    );
    expect((await reviewByClientEvent(db, "easy", "easy-1"))?.grade).toBe(3);
    expect((await reviewByClientEvent(db, "easy", "easy-3"))?.grade).toBe(4);
    expect((await cardState(db, "device:easy", made.cardId))?.successes).toBe(3);
  });

  it("is idempotent on clientEventId and undo restores the previous state", async () => {
    const db = await freshDb();
    const made = await makeCard(db, "undo");
    const first = await recordReview(
      db,
      command(made, { deviceId: "undo", clientEventId: "undo-review" }),
    );
    const again = await recordReview(
      db,
      command(made, { deviceId: "undo", clientEventId: "undo-review" }),
    );
    expect(again).toEqual({ id: first.id, duplicate: true });
    expect((await cardState(db, "device:undo", made.cardId))?.reps).toBe(1);
    const undone = await recordReview(
      db,
      command(made, {
        deviceId: "undo",
        clientEventId: "undo-event",
        revertsClientEventId: "undo-review",
        now: now + 5,
      }),
    );
    expect(undone.duplicate).toBe(false);
    expect(await cardState(db, "device:undo", made.cardId)).toBeNull();
    expect(await gradesForDevice(db, "undo")).toEqual([]);
    const repeat = await recordReview(
      db,
      command(made, {
        deviceId: "undo",
        clientEventId: "undo-event",
        revertsClientEventId: "undo-review",
      }),
    );
    expect(repeat.duplicate).toBe(true);
  });

  it("returns 400 for a non-numeric grade and never a 500", async () => {
    const db = await freshDb();
    const who = identity("api");
    const response = await reviewResponse(
      jsonRequest({ confidence: "NaN", grade: Number.NaN }),
      who,
      db,
    );
    expect(response.status).toBe(400);
    const body = (await response.json()) as { error: string };
    expect(body.error).toBe("Review input is invalid.");
    const broken = await reviewResponse(
      new Request("http://local/api/reviews", { method: "POST", body: "{" }),
      who,
      db,
    );
    expect(broken.status).toBe(400);
  });
});

function expectScheduled(input: {
  state: { due: number; reps: number; fsrs_state: string } | null;
  logged: {
    stabilityBefore: number | null;
    dueBefore: number | null;
    stabilityAfter: number | null;
    dueAfter: number | null;
    stateAfter: string | null;
  } | null;
  soon: { cards: { id: string }[] } | null;
  later: { cards: { id: string }[] } | null;
  cardId: string;
  saved: { duplicate: boolean };
}): void {
  const { state, logged, soon, later, cardId, saved } = input;
  if (!state || !logged || !soon || !later) throw new Error("missing schedule");
  expect(state.due).toBeGreaterThan(now);
  expect(state.reps).toBeGreaterThan(0);
  expect(state.fsrs_state.length).toBeGreaterThan(0);
  expect(logged.stabilityBefore).not.toBeNull();
  expect(logged.dueBefore).not.toBeNull();
  expect(logged.stabilityAfter).not.toBeNull();
  expect(logged.dueAfter).toBe(state.due);
  expect(logged.stateAfter).toBe(state.fsrs_state);
  expect(soon.cards.map((card) => card.id)).not.toContain(cardId);
  expect(later.cards.map((card) => card.id)).toContain(cardId);
  expect(saved.duplicate).toBe(false);
}

function studyAt(ownerKey: string, at: number) {
  return { ownerKey, now: at, random: () => 0.42 };
}

function identity(deviceId: string): Identity {
  return { userId: null, deviceId, email: null, rejected: false };
}

function jsonRequest(extra: Record<string, unknown>): Request {
  return new Request("http://local/api/reviews", {
    method: "POST",
    body: JSON.stringify({
      clientEventId: "event-1234",
      cardId: "card-1234",
      deckId: "deck-1234",
      swipe: "right",
      mode: "swipe",
      elapsedMs: 0,
      ...extra,
    }),
  });
}

function command(
  made: { deckId: string; cardId: string },
  extra: Partial<ReviewCommand> & { deviceId: string; clientEventId: string },
): ReviewCommand {
  return {
    cardId: made.cardId,
    deckId: made.deckId,
    userId: null,
    ownerKey: `device:${extra.deviceId}`,
    now,
    swipe: "right",
    confidence: 4,
    mode: "swipe",
    elapsedMs: 10,
    variantId: null,
    variantKind: null,
    confidencePhase: "post",
    autoGraded: false,
    holdout: true,
    cram: false,
    revertsClientEventId: null,
    ...extra,
  };
}

async function makeCard(db: AppDatabase, deviceId: string) {
  const deckId = await insertDeck(db, {
    title: `Deck ${deviceId}`,
    userId: null,
    deviceId,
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
  return { deckId, cardId };
}

async function freshDb(): Promise<AppDatabase> {
  const url = process.env.DATABASE_URL?.startsWith("postgres")
    ? process.env.DATABASE_URL
    : `file:${path.join(mkdtempSync(path.join(tmpdir(), "fd-")), "test.db")}`;
  const db = openDatabase(url);
  await migrate(db);
  return db;
}
