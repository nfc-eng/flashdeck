import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { cardsInDeck, migrate, openDatabase, variantsForDeck } from "@flashdeck/db";
import { describe, expect, it } from "vitest";

import { clearLimits } from "../guard/limit";
import { parseCardFace, parseCollectionTitle, parseImportText } from "../guard/input";
import { addCollectionCard, createCollection, importCollectionCards } from "./mutate";
import { readCollection } from "./read";
import { postCard, postCollection, postImport } from "./http";

describe("collection writes", () => {
  it("parses a name, a card, and a paste", () => {
    expect(parseCollectionTitle({ title: "  Verbs  " })).toEqual({ title: "Verbs" });
    expect(() => parseCollectionTitle({ title: " " })).toThrow(/Name the collection/u);
    expect(parseCardFace({ front: " ir ", back: " to go " })).toEqual({
      front: "ir",
      back: "to go",
    });
    expect(() => parseCardFace({ front: "", back: "x" })).toThrow(/front and a back/u);
    expect(parseImportText({ text: "cat - animal" }).text).toBe("cat - animal");
    expect(() => parseImportText({ text: "x".repeat(200_001) })).toThrow(/too large/u);
  });

  it("creates an empty collection and adds one card", async () => {
    const db = await fresh();
    const who = owner("solo");
    const made = await createCollection(db, who, "Verbs");
    expect(made.code).toHaveLength(8);
    expect(await cardsInDeck(db, made.id)).toEqual([]);
    const empty = await readCollection(db, made.id, {
      userId: who.userId,
      deviceId: who.deviceId,
      ownerKey: `device:${who.deviceId}`,
      now: Date.now(),
    });
    expect(empty).toMatchObject({
      title: "Verbs",
      count: 0,
      ready: 0,
      cards: [],
      studyable: false,
    });
    const added = await addCollectionCard(db, who, made.id, {
      front: "ir",
      back: "to go",
    });
    const again = await addCollectionCard(db, who, made.id, {
      front: "ser",
      back: "to be",
    });
    expect(added?.id).toBeTruthy();
    const cards = await cardsInDeck(db, made.id);
    expect(cards.map((card) => [card.term, card.definition, card.position])).toEqual([
      ["ir", "to go", 0],
      ["ser", "to be", 1],
    ]);
    expect(await variantsForDeck(db, made.id)).not.toEqual([]);
    expect(again?.id).not.toBe(added?.id);
    const listed = await readCollection(db, made.id, {
      userId: who.userId,
      deviceId: who.deviceId,
      ownerKey: `device:${who.deviceId}`,
      now: Date.now(),
    });
    expect(listed?.studyable).toBe(true);
    expect(
      await addCollectionCard(db, owner("other"), made.id, { front: "a", back: "b" }),
    ).toBeNull();
  });

  it("imports valid cards and keeps bad rows out", async () => {
    const db = await fresh();
    const who = owner("import");
    const made = await createCollection(db, who, "Animals");
    const bad = await importCollectionCards(db, who, made.id, '[{"front":"cat"}]');
    expect(bad).toEqual({ issues: [{ row: 1, message: "Needs a back." }] });
    expect(await cardsInDeck(db, made.id)).toEqual([]);
    const empty = await importCollectionCards(db, who, made.id, "   ");
    expect(empty).toEqual({
      issues: [{ row: 1, message: "Paste at least one card." }],
    });
    const good = await importCollectionCards(
      db,
      who,
      made.id,
      '[{"question":"dog","answer":"barks"}]',
    );
    expect(good).toEqual({ added: 1 });
    expect((await cardsInDeck(db, made.id))[0]?.term).toBe("dog");
    expect(await importCollectionCards(db, owner("nope"), made.id, "[]")).toBeNull();
  });

  it("answers the HTTP routes", async () => {
    clearLimits();
    const db = await fresh();
    const who = {
      userId: null,
      deviceId: `http-${crypto.randomUUID()}`,
      email: null,
      rejected: false,
    };
    const created = await postCollection(request({ title: "Shore" }), who, db);
    expect(created.status).toBe(200);
    const body = (await created.json()) as { id: string; code: string };
    const missing = await postCard(
      request({ front: "tide", back: "the sea" }),
      who,
      db,
      "missing-id-value",
    );
    expect(missing.status).toBe(404);
    const added = await postCard(
      request({ front: "tide", back: "the sea" }),
      who,
      db,
      body.id,
    );
    expect(added.status).toBe(200);
    const refused = await postImport(
      request({ text: '[{"front":"x"}]' }),
      who,
      db,
      body.id,
    );
    expect(refused.status).toBe(400);
    const imported = await postImport(
      request({ text: "gull - a shore bird" }),
      who,
      db,
      body.id,
    );
    expect(imported.status).toBe(200);
    expect(await cardsInDeck(db, body.id)).toHaveLength(2);
    const unnamed = await postCollection(request({ title: " " }), who, db);
    expect(unnamed.status).toBe(400);
  });
});

function owner(name: string) {
  return { userId: null, deviceId: `${name}-${crypto.randomUUID()}` };
}

function request(body: unknown): Request {
  return new Request("http://local/api/collections", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function fresh() {
  const url = process.env.DATABASE_URL?.startsWith("postgres")
    ? process.env.DATABASE_URL
    : `file:${path.join(mkdtempSync(path.join(tmpdir(), "fd-")), "test.db")}`;
  const db = openDatabase(url);
  await migrate(db);
  return db;
}
