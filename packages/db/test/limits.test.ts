import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { migrate, openDatabase, takeReviewToken, type AppDatabase } from "../src/index";

const now = 1_700_000_000_000;

describe("review token bucket", () => {
  it("given a client inside the minute budget, when they rate 120 times, then every rating is allowed", async () => {
    const db = await fresh();
    const key = bucket("deck-a", "human");
    const answers = [];
    for (let index = 0; index < 120; index += 1) {
      answers.push(await takeReviewToken(db, key, now));
    }
    expect(answers.every(Boolean)).toBe(true);
  });

  it("given that client already used the minute budget, when they rate again immediately, then the rating is refused", async () => {
    const db = await fresh();
    const key = bucket("deck-a", "script");
    for (let index = 0; index < 120; index += 1) await takeReviewToken(db, key, now);
    expect(await takeReviewToken(db, key, now)).toBe(false);
  });

  it("given a refused client, when half a second has passed, then one more rating is allowed", async () => {
    const db = await fresh();
    const key = bucket("deck-a", "refill");
    for (let index = 0; index < 120; index += 1) await takeReviewToken(db, key, now);
    expect(await takeReviewToken(db, key, now + 500)).toBe(true);
    expect(await takeReviewToken(db, key, now + 500)).toBe(false);
  });

  it("given one connection spent the budget, when a second connection rates, then that rating is refused", async () => {
    const url = databaseUrl();
    const first = openDatabase(url);
    const second = openDatabase(url);
    await migrate(first);
    await migrate(second);
    const key = bucket("deck-a", "shared");
    for (let index = 0; index < 120; index += 1) await takeReviewToken(first, key, now);
    expect(await takeReviewToken(second, key, now)).toBe(false);
  });

  it("given one deck's budget is spent, when the same client rates another deck, then the rating is allowed", async () => {
    const db = await fresh();
    const spent = bucket("deck-a", "person");
    for (let index = 0; index < 120; index += 1) await takeReviewToken(db, spent, now);
    expect(await takeReviewToken(db, bucket("deck-b", "person"), now)).toBe(true);
  });
});

const runId = crypto.randomUUID();

function bucket(deckId: string, deviceId: string): string {
  return `review:${deckId}:${deviceId}:${runId}`;
}

function databaseUrl(): string {
  if (process.env.DATABASE_URL?.startsWith("postgres")) return process.env.DATABASE_URL;
  return `file:${path.join(mkdtempSync(path.join(tmpdir(), "fd-")), "limit.db")}`;
}

async function fresh(): Promise<AppDatabase> {
  const db = openDatabase(databaseUrl());
  await migrate(db);
  return db;
}
