import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  migrate,
  openDatabase,
  reviewBucketKey,
  reviewByClientEvent,
  takeReviewToken,
  type AppDatabase,
} from "@flashdeck/db";
import { describe, expect, it } from "vitest";

import type { Identity } from "../owner";
import { reviewResponse } from "./http";

describe("review responses under the limit", () => {
  it("given a client still inside the budget, when they submit a review, then the server stores it", async () => {
    const db = await fresh();
    const response = await reviewResponse(reviewRequest("stored-1"), person("ada"), db);
    expect(response.status).toBe(200);
    expect(await reviewByClientEvent(db, "ada", "stored-1")).not.toBeNull();
  });

  it("given a client who already used the budget, when they submit a review, then the server answers 429 and stores nothing", async () => {
    const db = await fresh();
    const who = person("ada");
    const later = Date.now() + 60_000;
    const key = reviewBucketKey("deck-1234", who.deviceId);
    for (let index = 0; index < 120; index += 1) await takeReviewToken(db, key, later);
    const response = await reviewResponse(reviewRequest("stored-2"), who, db);
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("1");
    expect(await reviewByClientEvent(db, "ada", "stored-2")).toBeNull();
  });
});

function person(deviceId: string): Identity {
  return { userId: null, deviceId, email: null, rejected: false };
}

function reviewRequest(clientEventId: string): Request {
  return new Request("http://local/api/reviews", {
    method: "POST",
    body: JSON.stringify({
      clientEventId,
      cardId: "card-1234",
      deckId: "deck-1234",
      swipe: "right",
      confidence: 4,
      mode: "swipe",
      elapsedMs: 0,
    }),
  });
}

async function fresh(): Promise<AppDatabase> {
  const url = process.env.DATABASE_URL?.startsWith("postgres")
    ? process.env.DATABASE_URL
    : `file:${path.join(mkdtempSync(path.join(tmpdir(), "fd-")), "limit.db")}`;
  const db = openDatabase(url);
  await migrate(db);
  return db;
}
