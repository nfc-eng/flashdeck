import { describe, expect, it } from "vitest";
import { assert, constantFrom, integer, property } from "fast-check";

import { confidenceLabel, mapGrade, type Confidence } from "../src/index";

describe("mapGrade", () => {
  it("sends every left swipe to Again", () => {
    for (const confidence of [1, 2, 3, 4, 5] as const) {
      expect(mapGrade({ swipe: "left", confidence, priorSuccesses: 4 })).toBe(1);
    }
  });

  it("maps the right-swipe scale, and keeps Easy behind two recalls", () => {
    expect(mapGrade({ swipe: "right", confidence: 1, priorSuccesses: 3 })).toBe(2);
    expect(mapGrade({ swipe: "right", confidence: 2, priorSuccesses: 0 })).toBe(2);
    expect(mapGrade({ swipe: "right", confidence: 3, priorSuccesses: 0 })).toBe(3);
    expect(mapGrade({ swipe: "right", confidence: 4, priorSuccesses: 0 })).toBe(3);
    expect(mapGrade({ swipe: "right", confidence: 5, priorSuccesses: 1 })).toBe(3);
    expect(mapGrade({ swipe: "right", confidence: 5, priorSuccesses: 2 })).toBe(4);
  });

  it("stays inside the four FSRS grades", () => {
    assert(
      property(
        constantFrom("left" as const, "right" as const),
        integer({ min: 1, max: 5 }),
        integer({ min: 0, max: 12 }),
        (swipe, confidence, priorSuccesses) => {
          const grade = mapGrade({
            swipe,
            confidence: confidence as Confidence,
            priorSuccesses,
          });
          expect(grade).toBeGreaterThanOrEqual(1);
          expect(grade).toBeLessThanOrEqual(4);
        },
      ),
    );
  });

  it("labels the five buttons", () => {
    expect(confidenceLabel(4)).toBe("Solid");
  });
});
