import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  appendReview,
  columnNames,
  ensureShare,
  insertCard,
  insertDeck,
  insertVariant,
  listDecks,
  migrate,
  openDatabase,
  pgColumnNames,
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
      "reviewLogs",
    ] as const) {
      expect(columnNames(table)).toEqual(pgColumnNames(table));
    }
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
      stabilityBefore: null,
      difficultyBefore: null,
      dueBefore: null,
      retrievability: null,
      stateBefore: null,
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
  });
});
