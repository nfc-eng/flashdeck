import { describe, expect, it } from "vitest";

import { buildQueue, mixDecks, placeAfterAnswer, type QueueCard } from "../src/index";

function card(
  id: string,
  deckId: string,
  isNew: boolean,
  dueAt: number | null,
): QueueCard {
  return { id, deckId, isNew, dueAt };
}

describe("queue", () => {
  it("mixes decks and respects caps", () => {
    const now = 1_000;
    const cards = [
      card("a1", "a", false, 100),
      card("a2", "a", false, 100),
      card("b1", "b", false, 100),
      card("n1", "a", true, null),
      card("later", "a", false, 5_000),
    ];
    const queue = buildQueue(cards, {
      now,
      reviewCap: 2,
      newCap: 1,
      reviewsDone: 0,
      newDone: 0,
      random: () => 0,
    });
    expect(queue).toHaveLength(3);
    expect(queue.filter((item) => item.isNew)).toHaveLength(1);
    expect(queue.some((item) => item.id === "later")).toBe(false);
  });

  it("returns cards across decks instead of one block", () => {
    const mixed = mixDecks(
      [card("a", "a", false, 1), card("b", "b", false, 1), card("c", "a", false, 1)],
      () => 0,
    );
    expect(mixed).toHaveLength(3);
    expect(new Set(mixed.map((item) => item.deckId))).toEqual(new Set(["a", "b"]));
  });

  it("puts a miss back and lets a graduated card leave", () => {
    const learning = { isNew: true, streak: 1 };
    const again = placeAfterAnswer({
      rest: [{ isNew: false, streak: 0 }],
      card: learning,
      swipe: "left",
      graduateAfter: 2,
      cram: false,
    });
    expect(again).toHaveLength(2);
    const graduated = placeAfterAnswer({
      rest: [],
      card: { isNew: true, streak: 2 },
      swipe: "right",
      graduateAfter: 2,
      cram: false,
    });
    expect(graduated).toEqual([]);
    const cram = placeAfterAnswer({
      rest: [],
      card: learning,
      swipe: "left",
      graduateAfter: 2,
      cram: true,
    });
    expect(cram).toHaveLength(1);
    const stillLearning = placeAfterAnswer({
      rest: [{ isNew: false, streak: 4 }],
      card: { isNew: true, streak: 0 },
      swipe: "right",
      graduateAfter: 2,
      cram: false,
    });
    expect(stillLearning).toHaveLength(2);
    const cramKnown = placeAfterAnswer({
      rest: [{ isNew: false, streak: 4 }],
      card: learning,
      swipe: "right",
      graduateAfter: 2,
      cram: true,
    });
    expect(cramKnown).toEqual([{ isNew: false, streak: 4 }]);
  });
});
