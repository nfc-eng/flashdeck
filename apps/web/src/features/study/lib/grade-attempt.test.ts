import { describe, expect, it } from "vitest";

import { advance, rateLocked, undoModel } from "./advance";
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
    const next = advance(model, "left", null, true);
    expect(next.queue[0]?.id).toBe("1");
    const undone = undoModel(next);
    expect(undone.phase).toBe("attempt");
  });

  it("undoes a rating that was locked before confidence", () => {
    const model = openModel([card], true, 15);
    const rated = rateLocked(model, "right", null);
    expect(rated.phase).toBe("feedback");
    expect(rated.showAnswer).toBe(true);
    expect(undoModel(rated).phase).toBe("attempt");
  });
});
