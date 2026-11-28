import { describe, expect, it } from "vitest";

import { shuffleWith } from "../src/queue/shuffle";
import { advanceCard, missNote } from "../src/session/cards";
import { bumpStats } from "../src/session/stats";
import type { MemoryCard } from "../src/schedule/types";
import type { SessionStats, StudyCard } from "../src/session/types";

const zeros = [0, 0, 0, 0, 0, 0] as SessionStats["ratingsAfterLeft"];

function freshStats(): SessionStats {
  return {
    reviewed: 0,
    right: 0,
    left: 0,
    undos: 0,
    promptsSkipped: 0,
    promptsAnswered: 0,
    ratingsAfterLeft: [...zeros],
    ratingsAfterRight: [...zeros],
  };
}

function studyCard(): StudyCard {
  return {
    id: "a",
    deckId: "deck",
    deckTitle: "Deck",
    term: "a",
    definition: "back",
    cardType: "basic",
    flagged: false,
    isNew: true,
    streak: 0,
    successes: 1,
    lapses: 0,
    memory: null,
  };
}

const memory: MemoryCard = {
  stability: 1,
  stabilityFast: 1,
  difficulty: 5,
  state: 2,
  scheduleStatus: "review",
  dueAt: "2026-03-02T00:00:00.000Z",
  lastReviewAt: null,
  cardId: "a",
  reps: 1,
  lapses: 0,
  scheduledDays: 1,
  learningStep: 0,
};

describe("counts, shuffle, and card advance", () => {
  it("given a left rating of 4, when the session counts it, then the miss total and that bucket rise", () => {
    const next = bumpStats(freshStats(), "left", 4);
    expect(next.reviewed).toBe(1);
    expect(next.left).toBe(1);
    expect(next.right).toBe(0);
    expect(next.ratingsAfterLeft[4]).toBe(1);
    expect(next.ratingsAfterRight[4]).toBe(0);
  });

  it("given a right rating of 1, when the session counts it, then only the right bucket rises", () => {
    const next = bumpStats(freshStats(), "right", 1);
    expect(next.right).toBe(1);
    expect(next.left).toBe(0);
    expect(next.ratingsAfterRight[1]).toBe(1);
    expect(next.ratingsAfterLeft[1]).toBe(0);
  });

  it("given three cards and a random source that always picks the front, when the deck is shuffled, then the last card moves forward", () => {
    expect(shuffleWith(["a", "b", "c"], () => 0)).toEqual(["b", "c", "a"]);
    expect(shuffleWith(["a", "b", "c"], () => 0.999)).toEqual(["a", "b", "c"]);
    expect(shuffleWith(["only"], () => 0)).toEqual(["only"]);
  });

  it("given a new card answered correctly past the graduate line, when it advances, then the streak stays and the card is no longer new", () => {
    const next = advanceCard(studyCard(), "right", memory, 1);
    expect(next.streak).toBe(1);
    expect(next.successes).toBe(2);
    expect(next.lapses).toBe(0);
    expect(next.isNew).toBe(false);
    expect(next.memory).toBe(memory);
  });

  it("given a miss, when the card advances, then the streak resets and a lapse is recorded", () => {
    const next = advanceCard(
      { ...studyCard(), isNew: false, streak: 2 },
      "left",
      memory,
      2,
    );
    expect(next.streak).toBe(0);
    expect(next.successes).toBe(1);
    expect(next.lapses).toBe(1);
    expect(next.isNew).toBe(false);
    expect(advanceCard(studyCard(), "left", memory, 2).isNew).toBe(true);
  });

  it("given a sure miss, when the note is chosen, then it says the card comes back soon", () => {
    expect(missNote("left", 3)).toContain("sure");
    expect(missNote("left", 2)).toBeNull();
    expect(missNote("right", 5)).toBeNull();
  });
});
