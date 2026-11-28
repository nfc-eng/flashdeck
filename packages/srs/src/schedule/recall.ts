import type { Scheduler } from "./scheduler";
import type { MemoryCard } from "./types";

/** Predicted recall before this review. Null until the card has a stability. */
export function predictRecall(
  scheduler: Scheduler,
  card: MemoryCard,
  now: Date,
): number | null {
  if (!card.lastReviewAt || card.stability <= 0) return null;
  const elapsed = scheduler.chrono.difference(new Date(card.lastReviewAt), now);
  const memory = {
    stability: card.stability,
    stabilityFast: card.stabilityFast,
    difficulty: card.difficulty,
  };
  return scheduler.model.forgettingCurve(memory as never, elapsed);
}
