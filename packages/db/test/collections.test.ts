import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import {
  collectionCounts,
  collectionLine,
  deckForOwner,
  insertCard,
  insertDeck,
  listCollections,
  migrate,
  openDatabase,
  run,
  saveCardState,
  studyLine,
} from "../src/index";

const now = 1_700_000_000_000;

describe("ready lines", () => {
  it("given six new cards, when the lines are written, then all six are to study", () => {
    expect(collectionLine(6, 6)).toBe("6 cards, 6 to study");
    expect(studyLine(6)).toBe("6 to study");
  });

  it("given six cards and two ready, when the lines are written, then both say 2 to study", () => {
    expect(collectionLine(6, 2)).toBe("6 cards, 2 to study");
    expect(studyLine(2)).toBe("2 to study");
  });

  it("given nothing queued, when the lines are written, then they say done and never none", () => {
    expect(collectionLine(6, 0)).toBe("6 cards, done for today");
    expect(collectionLine(1, 0)).toBe("1 card, done for today");
    expect(studyLine(0)).toBe("Done for today");
    expect(collectionLine(0, 0)).not.toContain("0 due");
    expect(studyLine(0)).not.toContain("None");
  });
});

describe("collections", () => {
  it("given a new card and a due card, when the owner counts them, then both are ready", async () => {
    const db = await fresh();
    const deviceId = `device-${crypto.randomUUID()}`;
    const owner = { userId: null, deviceId };
    const deckId = await insertDeck(db, { title: "Verbs", userId: null, deviceId });
    const dueId = await insertCard(db, card(deckId, 0, "ir"));
    const laterId = await insertCard(db, card(deckId, 1, "ser"));
    await insertCard(db, card(deckId, 2, "estar"));
    await saveCardState(db, state(dueId, deckId, `device:${deviceId}`, now - 1));
    await saveCardState(
      db,
      state(laterId, deckId, `device:${deviceId}`, now + 86_400_000),
    );
    await saveCardState(db, state(dueId, deckId, "device:other", now - 1));

    expect(await collectionCounts(db, deckId, `device:${deviceId}`, now)).toEqual({
      cards: 3,
      ready: 2,
    });
    const listed = await listCollections(db, owner, `device:${deviceId}`, now);
    expect(listed).toEqual([{ id: deckId, title: "Verbs", cards: 3, ready: 2 }]);
    expect(await deckForOwner(db, deckId, owner)).toMatchObject({
      id: deckId,
      title: "Verbs",
    });
    expect(
      await deckForOwner(db, deckId, { userId: null, deviceId: "other" }),
    ).toBeNull();
  });

  it("lists only the owner's collections, newest first", async () => {
    const db = await fresh();
    const deviceId = `device-${crypto.randomUUID()}`;
    const owner = { userId: null, deviceId };
    const older = await insertDeck(db, { title: "Older", userId: null, deviceId });
    const newer = await insertDeck(db, { title: "Newer", userId: null, deviceId });
    await insertDeck(db, {
      title: "Theirs",
      userId: null,
      deviceId: `other-${deviceId}`,
    });
    await run(db, sql`update decks set updated_at = ${now} where id = ${older}`);
    await run(db, sql`update decks set updated_at = ${now + 5} where id = ${newer}`);

    const listed = await listCollections(db, owner, `device:${deviceId}`, now);
    expect(listed.map((row) => row.title)).toEqual(["Newer", "Older"]);
  });

  it("lists collections for a signed-in user", async () => {
    const db = await fresh();
    const userId = `user-${crypto.randomUUID()}`;
    const owner = { userId, deviceId: "device-user" };
    const deckId = await insertDeck(db, {
      title: "Mine",
      userId,
      deviceId: "device-user",
    });
    await insertDeck(db, {
      title: "Other",
      userId: `other-${userId}`,
      deviceId: "device-user",
    });
    const listed = await listCollections(db, owner, `user:${userId}`, now);
    expect(listed.map((row) => row.id)).toEqual([deckId]);
    expect(await deckForOwner(db, deckId, owner)).toMatchObject({ title: "Mine" });
    expect(
      await deckForOwner(db, deckId, {
        userId: `nope-${userId}`,
        deviceId: "device-user",
      }),
    ).toBeNull();
    expect(
      await deckForOwner(db, deckId, { userId: null, deviceId: "other-device" }),
    ).toBeNull();
  });
});

function card(deckId: string, position: number, term: string) {
  return {
    deckId,
    cardType: "basic",
    term,
    definition: `${term} def`,
    snippet: null,
    language: null,
    position,
    flagged: 0,
  };
}

function state(cardId: string, deckId: string, ownerKey: string, due: number) {
  return {
    ownerKey,
    cardId,
    deckId,
    fsrsJson: "{}",
    fsrsState: "Review",
    stability: 1,
    difficulty: 5,
    due,
    reps: 1,
    lapses: 0,
    successes: 1,
    updatedAt: now,
  };
}

async function fresh() {
  const url = process.env.DATABASE_URL?.startsWith("postgres")
    ? process.env.DATABASE_URL
    : `file:${path.join(mkdtempSync(path.join(tmpdir(), "fd-")), "test.db")}`;
  const db = openDatabase(url);
  await migrate(db);
  return db;
}
