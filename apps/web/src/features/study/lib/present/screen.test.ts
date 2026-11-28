import { describe, expect, it } from "vitest";

import {
  cardTint,
  confidenceName,
  promptClass,
  roundTally,
  showChip,
  stackLayers,
} from "./screen";

describe("stack layers", () => {
  it("shows two layers with three or more cards left", () => {
    expect(stackLayers(3)).toBe(2);
    expect(stackLayers(12)).toBe(2);
  });

  it("shows one layer with two cards left and none on the last card", () => {
    expect(stackLayers(2)).toBe(1);
    expect(stackLayers(1)).toBe(0);
  });
});

describe("prompt size", () => {
  it("uses 40px up to 40 characters, 32px through 90, then 24px", () => {
    expect(promptClass("library")).toBe("text-3xl");
    expect(promptClass("a".repeat(40))).toBe("text-3xl");
    expect(promptClass("a".repeat(41))).toBe("text-2xl");
    expect(promptClass("a".repeat(90))).toBe("text-2xl");
    expect(promptClass("a".repeat(91))).toBe("text-xl");
  });
});

describe("confidence name", () => {
  it("spells the rating for assistive tech", () => {
    expect(confidenceName(4, "Solid", "6 days")).toBe(
      "Confidence 4 of 5, solid, next review in 6 days",
    );
  });
});

describe("swipe tint", () => {
  it("keeps the pending tint after the finger lifts", () => {
    expect(cardTint(0, "right")).toBe("good");
    expect(cardTint(0, "left")).toBe("miss");
    expect(showChip(0, "right")).toBe("good");
    expect(showChip(12, null)).toBe(null);
    expect(showChip(41, null)).toBe("good");
  });
});

describe("round tally", () => {
  it("counts the round and warns when misses are 40 percent or more", () => {
    const swipes: ("left" | "right")[] = [
      ...Array.from({ length: 11 }, () => "right" as const),
      ...Array.from({ length: 4 }, () => "left" as const),
    ];
    expect(roundTally(swipes, 15)).toEqual({ hits: 11, misses: 4, warn: false });
    const rough = Array.from({ length: 6 }, () => "left" as const);
    expect(roundTally(rough, 15)?.warn).toBe(true);
    expect(roundTally([], 15)).toBeNull();
  });
});
