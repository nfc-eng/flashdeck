import { describe, expect, it } from "vitest";

import {
  applyReview,
  clampRetention,
  emptyCard,
  formatGap,
  previewGaps,
  replayCard,
} from "../src/index";
import { predictRecall, schedulerFor } from "../src/schedule";

describe("schedule", () => {
  it("clamps retention to the slider", () => {
    expect(clampRetention(0.5)).toBe(0.8);
    expect(clampRetention(0.99)).toBe(0.95);
    expect(clampRetention(0.9)).toBe(0.9);
  });

  it("replays one review to the same card", async () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    const card = await emptyCard("card-1", now, 0.9);
    const applied = await applyReview({ card, grade: 3, now, retention: 0.9 });
    const replayed = await replayCard({
      cardId: "card-1",
      retention: 0.9,
      events: [
        {
          id: "event-1",
          cardId: "card-1",
          reviewedAt: now.getTime(),
          grade: 3,
          revertsId: null,
          countsForSchedule: true,
        },
      ],
    });
    expect(replayed.difficulty).toBeCloseTo(applied.card.difficulty, 4);
    expect(replayed.reps).toBe(applied.card.reps);
  });

  it("drops a reverted review", async () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    const fresh = await emptyCard("card-2", now, 0.9);
    const replayed = await replayCard({
      cardId: "card-2",
      retention: 0.9,
      events: [
        {
          id: "event-1",
          cardId: "card-2",
          reviewedAt: now.getTime(),
          grade: 1,
          revertsId: null,
          countsForSchedule: true,
        },
        {
          id: "undo-1",
          cardId: "card-2",
          reviewedAt: now.getTime() + 1,
          grade: 1,
          revertsId: "event-1",
          countsForSchedule: false,
        },
      ],
    });
    expect(replayed.reps).toBe(fresh.reps);
  });

  it("formats short and long gaps", () => {
    const start = new Date("2026-01-01T00:00:00.000Z");
    expect(formatGap(start, new Date(start.getTime() + 10 * 60000))).toBe("10 min");
    expect(formatGap(start, new Date(start.getTime() + 3 * 86400000))).toBe("3 days");
    expect(formatGap(start, new Date(start.getTime() + 20 * 86400000))).toBe("3 wk");
    expect(formatGap(start, new Date(start.getTime() + 5 * 3600000))).toBe("5 hr");
  });

  it("previews a gap and a recall probability", async () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    const card = await emptyCard("card-3", now, 0.9);
    const gaps = await previewGaps({
      card,
      swipe: "right",
      priorSuccesses: 2,
      now,
      retention: 0.9,
    });
    expect(gaps).toHaveLength(5);
    const scheduler = await schedulerFor(0.9);
    expect(predictRecall(scheduler, card, now)).toBeNull();
    const reviewed = await applyReview({ card, grade: 3, now, retention: 0.9 });
    const later = new Date("2026-01-03T00:00:00.000Z");
    const recall = predictRecall(scheduler, reviewed.card, later);
    expect(recall).not.toBeNull();
  });
});
