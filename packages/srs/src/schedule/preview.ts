import type { Confidence, Swipe } from "../grades/map-grade";
import { mapGrade } from "../grades/map-grade";
import { formatGap } from "../format/gap";
import { applyReview } from "./apply";
import type { MemoryCard } from "./types";

const levels = [1, 2, 3, 4, 5] as const;

/** Next-review labels for the five confidence buttons after a swipe. */
export async function previewGaps(input: {
  card: MemoryCard;
  swipe: Swipe;
  priorSuccesses: number;
  now: Date;
  retention: number;
}): Promise<string[]> {
  const labels: string[] = [];
  for (const confidence of levels) {
    labels.push(await oneGap(input, confidence));
  }
  return labels;
}

async function oneGap(
  input: {
    card: MemoryCard;
    swipe: Swipe;
    priorSuccesses: number;
    now: Date;
    retention: number;
  },
  confidence: Confidence,
): Promise<string> {
  const grade = mapGrade({
    swipe: input.swipe,
    confidence,
    priorSuccesses: input.priorSuccesses,
  });
  const applied = await applyReview({
    card: input.card,
    grade,
    now: input.now,
    retention: input.retention,
  });
  return formatGap(input.now, new Date(applied.card.dueAt));
}
