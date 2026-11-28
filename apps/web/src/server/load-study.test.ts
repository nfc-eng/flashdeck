import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  insertCard,
  insertDeck,
  migrate,
  openDatabase,
  saveCardState,
  type AppDatabase,
} from "@flashdeck/db";
import { describe, expect, it } from "vitest";

import { appOrigin, flashdeckMode, isAdmin, shareUrl } from "./config";
import { buildStudy } from "./load-study";
import { seedFor } from "./seed-gotchas";

describe("buildStudy", () => {
  it("uses the injected roll instead of the card index", async () => {
    const db = await freshDb();
    const deckId = await insertDeck(db, {
      title: "Rolls",
      userId: null,
      deviceId: "rolls",
    });
    await insertCard(db, card(deckId, 0, "one"));
    await insertCard(db, card(deckId, 1, "two"));
    const bundle = await buildStudy(db, deckId, null, {
      ownerKey: "device:rolls",
      now: Date.now(),
      random: () => 0.42,
    });
    expect(bundle?.cards).toHaveLength(2);
    expect(
      bundle?.cards.every((item) => item.roll === 0.42 && item.pick === 0.42),
    ).toBe(true);
    expect(bundle?.shareUrl).toContain("/d/");
  });

  it("caps new cards", async () => {
    const db = await freshDb();
    const deckId = await insertDeck(db, {
      title: "Many",
      userId: null,
      deviceId: "many",
    });
    for (let index = 0; index < 25; index += 1) {
      await insertCard(db, card(deckId, index, `term ${index}`));
    }
    const bundle = await buildStudy(db, deckId, null, {
      ownerKey: "device:many",
      now: Date.now(),
      random: () => 0.5,
    });
    expect(bundle?.cards).toHaveLength(20);
    expect(bundle?.leftOut).toBe(5);
  });

  it("has nothing queued when every card is scheduled ahead", async () => {
    const db = await freshDb();
    const deckId = await insertDeck(db, {
      title: "Later",
      userId: null,
      deviceId: "later",
    });
    const cardId = await insertCard(db, card(deckId, 0, "later"));
    await saveCardState(db, {
      ownerKey: "device:later",
      cardId,
      deckId,
      fsrsJson: "{}",
      fsrsState: "Review",
      stability: 1,
      difficulty: 5,
      due: Date.now() + 86_400_000,
      reps: 1,
      lapses: 0,
      successes: 1,
      updatedAt: Date.now(),
    });
    const bundle = await buildStudy(db, deckId, null, {
      ownerKey: "device:later",
      now: Date.now(),
      random: () => 0.2,
    });
    expect(bundle?.cards).toHaveLength(0);
    expect(bundle?.leftOut).toBe(0);
  });

  it("pins the original face when the link asks for it", async () => {
    const db = await freshDb();
    const deckId = await insertDeck(db, {
      title: "Original",
      userId: null,
      deviceId: "original",
    });
    await insertCard(db, card(deckId, 0, "library"));
    const bundle = await buildStudy(db, deckId, "original", {
      ownerKey: "device:original",
      now: Date.now(),
      random: () => 0.9,
    });
    expect(bundle?.cards.every((item) => item.roll === 0)).toBe(true);
    expect(bundle?.forcedKind).toBeNull();
  });

  it("seeds the gotcha deck once per owner", async () => {
    const db = await freshDb();
    const owner = { userId: null, deviceId: `seed-${Date.now()}` };
    const first = await seedFor(db, owner);
    const second = await seedFor(db, owner);
    expect(second.deckId).toBe(first.deckId);
    expect(second.code).toBe(first.code);
  });
});

describe("public origin and admin gate", () => {
  it("builds an absolute share URL from the public origin", () => {
    const previous = process.env.NEXT_PUBLIC_APP_URL;
    const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    process.env.NEXT_PUBLIC_APP_URL = "https://flashdeck.example/";
    expect(shareUrl("abcd1234")).toBe("https://flashdeck.example/d/abcd1234");
    delete process.env.NEXT_PUBLIC_APP_URL;
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "flashdeck.vercel.app";
    expect(appOrigin()).toBe("https://flashdeck.vercel.app");
    restore("NEXT_PUBLIC_APP_URL", previous);
    restore("VERCEL_PROJECT_PRODUCTION_URL", vercel);
  });

  it("reads FLASHDECK_MODE and admin env", () => {
    const mode = process.env.FLASHDECK_MODE;
    const token = process.env.ADMIN_TOKEN;
    const emails = process.env.ADMIN_EMAILS;
    process.env.FLASHDECK_MODE = "hosted";
    expect(flashdeckMode()).toBe("hosted");
    process.env.FLASHDECK_MODE = "other";
    expect(flashdeckMode()).toBe("selfhost");
    process.env.ADMIN_TOKEN = "adm-token";
    process.env.ADMIN_EMAILS = "owner@example.com";
    expect(isAdmin({ email: null, token: "adm-token" })).toBe(true);
    expect(isAdmin({ email: "owner@example.com", token: null })).toBe(true);
    expect(isAdmin({ email: null, token: "nope" })).toBe(false);
    restore("FLASHDECK_MODE", mode);
    restore("ADMIN_TOKEN", token);
    restore("ADMIN_EMAILS", emails);
  });
});

function card(deckId: string, position: number, term: string) {
  return {
    deckId,
    cardType: "basic",
    term,
    definition: `${term} means`,
    snippet: null,
    language: null,
    position,
    flagged: 0,
  };
}

function restore(name: string, value: string | undefined): void {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}

async function freshDb(): Promise<AppDatabase> {
  const url = process.env.DATABASE_URL?.startsWith("postgres")
    ? process.env.DATABASE_URL
    : `file:${path.join(mkdtempSync(path.join(tmpdir(), "fd-")), "test.db")}`;
  const db = openDatabase(url);
  await migrate(db);
  return db;
}
