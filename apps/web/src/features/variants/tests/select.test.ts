import { describe, expect, it } from "vitest";
import { assert, double, integer, property } from "fast-check";

import { pickWeighted, selectVariant, type StoredVariant } from "../index";

const variants: StoredVariant[] = [
  { id: "a", kind: "reverse", payload: { prompt: "p", answer: "a" } },
  { id: "b", kind: "cloze", payload: { prompt: "p", answer: "a" } },
];

describe("selectVariant", () => {
  it("holds out about one review in five", () => {
    let holdouts = 0;
    const samples = 4000;
    for (let index = 0; index < samples; index += 1) {
      const selection = selectVariant({
        roll: index / samples,
        pick: 0.2,
        variants,
        weakness: {},
      });
      if (selection.holdout) holdouts += 1;
    }
    expect(holdouts / samples).toBeGreaterThan(0.15);
    expect(holdouts / samples).toBeLessThan(0.25);
  });

  it("holds out about 20% of seeded random rolls", () => {
    assert(
      property(integer({ min: 1, max: 1_000_000_000 }), (seed) => {
        const random = mulberry32(seed);
        let held = 0;
        const samples = 500;
        for (let index = 0; index < samples; index += 1) {
          const selection = selectVariant({
            roll: random(),
            pick: random(),
            variants,
            weakness: {},
          });
          if (selection.holdout) held += 1;
        }
        const rate = held / samples;
        return rate > 0.12 && rate < 0.28;
      }),
    );
  });

  it("treats a roll under 0.2 as the original card", () => {
    assert(
      property(double({ min: 0, max: 0.999, noNaN: true }), (roll) => {
        const selection = selectVariant({ roll, pick: 0.4, variants, weakness: {} });
        expect(selection.holdout).toBe(roll < 0.2);
      }),
    );
  });

  it("leans toward the kind with more misses", () => {
    const picked = pickWeighted(variants, { reverse: 1, cloze: 0 }, 0.1);
    expect(picked.kind).toBe("reverse");
    const other = pickWeighted(variants, { reverse: 1, cloze: 0 }, 0.9);
    expect(other.kind).toBe("cloze");
  });
});

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let next = Math.imul(state ^ (state >>> 15), 1 | state);
    next = (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next;
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}
