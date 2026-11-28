export type Swipe = "left" | "right";

export type Confidence = 1 | 2 | 3 | 4 | 5;

export type FsrsGrade = 1 | 2 | 3 | 4;

export type GradeInput = {
  swipe: Swipe;
  confidence: Confidence;
  priorSuccesses: number;
};

/** Map a swipe and a 1-5 rating onto the four FSRS grades. */
export function mapGrade(input: GradeInput): FsrsGrade {
  if (input.swipe === "left") return 1;
  if (input.confidence <= 2) return 2;
  if (input.confidence < 5) return 3;
  if (input.priorSuccesses >= 2) return 4;
  return 3;
}
