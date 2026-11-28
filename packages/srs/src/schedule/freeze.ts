import type { MemoryCard } from "./types";

type FrozenSource = {
  stability: number;
  stabilityFast?: number;
  difficulty: number;
  state: number;
  scheduleStatus: string;
  dueAt: Date;
  lastReviewAt?: Date | null;
  cardId: string | number;
  reps: number;
  lapses: number;
  scheduledDays: number;
  learningStep?: number;
};

/** Copy a scheduler card into JSON-safe fields. */
export function freezeCard(card: FrozenSource): MemoryCard {
  const last = card.lastReviewAt ?? null;
  return {
    stability: card.stability,
    stabilityFast: card.stabilityFast ?? card.stability,
    difficulty: card.difficulty,
    state: card.state,
    scheduleStatus: card.scheduleStatus,
    dueAt: card.dueAt.toISOString(),
    lastReviewAt: last ? last.toISOString() : null,
    cardId: String(card.cardId),
    reps: card.reps,
    lapses: card.lapses,
    scheduledDays: card.scheduledDays,
    learningStep: card.learningStep ?? 0,
  };
}

/** Restore Date fields before a review. The scheduler card type is wider than this copy. */
export function thawCard(card: MemoryCard): FrozenSource {
  return {
    ...card,
    dueAt: new Date(card.dueAt),
    lastReviewAt: card.lastReviewAt ? new Date(card.lastReviewAt) : null,
  };
}
