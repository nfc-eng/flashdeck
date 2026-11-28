import { describe, expect, it } from "vitest";

import { identityFrom } from "../owner";
import { readSigned, signValue } from "./cookies";
import { parseDeck, parseReview } from "./input";
import { allow, clearLimits } from "./limit";
import { readJson } from "./json";

describe("cookies, limits, and input", () => {
  it("rejects a tampered device cookie", async () => {
    const secret = "test-secret";
    const signed = await signValue("device-1", secret);
    expect(await readSigned(signed, secret)).toBe("device-1");
    const tampered = `${signed.slice(0, -1)}x`;
    expect(await readSigned(tampered, secret)).toBeNull();
    const identity = await identityFrom({ deviceCookie: tampered, secret });
    expect(identity.rejected).toBe(true);
    expect(identity.deviceId).toBe("");
  });

  it("rate limits a noisy client", () => {
    clearLimits();
    expect(allow("deck:local", 0, 2)).toBe(true);
    expect(allow("deck:local", 10, 2)).toBe(true);
    expect(allow("deck:local", 20, 2)).toBe(false);
    expect(allow("deck:local", 70_000, 2)).toBe(true);
  });

  it("returns 400-shaped errors for a deck with too many cards", () => {
    const cards = Array.from({ length: 201 }, (_, index) => ({
      term: `t${index}`,
      definition: "d",
    }));
    expect(() => parseDeck({ title: "Too many", cards })).toThrow(
      /Deck input is invalid/u,
    );
    expect(() => parseReview({ confidence: Number.NaN })).toThrow(
      /Review input is invalid/u,
    );
    const huge = new Request("http://local", {
      method: "POST",
      body: "x".repeat(1_000_001),
    });
    return expect(readJson(huge)).rejects.toThrow(/too large/u);
  });
});
