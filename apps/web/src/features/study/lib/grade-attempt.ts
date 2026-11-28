import { mapGrade, type Confidence, type FsrsGrade } from "@flashdeck/srs";

/** Compare a typed or chosen answer with the sandbox or card text. */
export function gradeAttempt(expected: string, given: string): "left" | "right" {
  return normalize(expected) === normalize(given) ? "right" : "left";
}

function normalize(value: string): string {
  return value.trim().replaceAll("\r\n", "\n");
}

export function gradeReview(
  card: { priorSuccesses: number },
  swipe: "left" | "right",
  confidence: Confidence,
): FsrsGrade {
  return mapGrade({ swipe, confidence, priorSuccesses: card.priorSuccesses });
}
