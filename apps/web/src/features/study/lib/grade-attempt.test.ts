import { describe, expect, it } from "vitest";

import { progressLabel } from "../components/study-screen";
import { advance, commitAttempt, undoModel } from "./advance";
import { faceFor } from "./face";
import { gradeAttempt, gradeReview } from "./grade-attempt";
import { openModel } from "./machine";
import type { StudyCard } from "./types";

const card: StudyCard = {
  id: "1",
  deckId: "d",
  deckTitle: "JS",
  term: "Number plus string",
  definition: "12",
  snippet: "console.log(1 + '2')",
  cardType: "code",
  flagged: false,
  roll: 0.5,
  pick: 0.1,
  priorSuccesses: 0,
};

describe("study helpers", () => {
  it("grades a prediction by the printed text", () => {
    expect(gradeAttempt("12", " 12\n")).toBe("right");
    expect(gradeAttempt("12", "3")).toBe("left");
  });

  it("uses a forced predict-output variant", () => {
    const face = faceFor({
      card,
      variants: [
        {
          id: "v",
          kind: "predict-output",
          payload: {
            prompt: "Number plus string",
            snippet: "console.log(1 + '2')",
            answer: "12",
          },
        },
      ],
      roll: 0.9,
      pick: 0.2,
      weakness: {},
      forcedKind: "predict-output",
    });
    expect(face.autoGraded).toBe(true);
    expect(face.answer).toBe("12");
  });

  it("uses the card's prior recalls for Easy", () => {
    expect(gradeReview(card, "right", 5)).toBe(3);
    expect(gradeReview({ priorSuccesses: 2 }, "right", 5)).toBe(4);
  });

  it("puts a miss back and restores it on undo", () => {
    const model = openModel([card], true, 15);
    const next = advance(model, "left", true);
    expect(next.queue[0]?.id).toBe("1");
    const undone = undoModel(next);
    expect(undone.phase).toBe("attempt");
  });

  it("given a rated choice, when undo runs, then the same card is ready to answer again", () => {
    const model = openModel([card], true, 15);
    const locked = { ...model, phase: "rate" as const, attempt: "12" };
    const rated = commitAttempt(locked, "right", null);
    expect(rated.phase).toBe("feedback");
    expect(rated.history).toHaveLength(1);
    const undone = undoModel(rated);
    expect(undone.phase).toBe("attempt");
    expect(undone.attempt).toBe("");
    expect(undone.showAnswer).toBe(false);
    expect(undone.queue[0]?.id).toBe(card.id);
  });

  it("counts a requeued miss in the session total", () => {
    expect(progressLabel(0, 20)).toBe("1 of 20");
    expect(progressLabel(1, 19)).toBe("2 of 20");
    expect(progressLabel(1, 20)).toBe("2 of 21");
  });

  it("drops a miss note when the next card starts", () => {
    const second = { ...card, id: "2", term: "Array plus array" };
    const model = openModel([card, second], true, 15);
    const rated = commitAttempt(
      { ...model, phase: "rate", attempt: "nope" },
      "left",
      "You were sure, and the answer was different. This card comes back in a few cards.",
    );
    expect(rated.note).toContain("sure");
    const next = advance(rated, "left", true);
    expect(next.note).toBeNull();
    expect(next.queue[0]?.id).toBe("2");
  });
});
