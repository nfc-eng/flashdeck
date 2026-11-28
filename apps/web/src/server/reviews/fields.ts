import type { CardStateInput, ReviewInput } from "@flashdeck/db";
import type { MemoryCard } from "@flashdeck/srs";

import type { ReviewCommand } from "./command";

export const RETENTION = 0.9;

export function parseCard(json: string, cardId: string): MemoryCard | null {
  try {
    const value = JSON.parse(json) as MemoryCard;
    if (value.cardId !== cardId || typeof value.dueAt !== "string") return null;
    return value;
  } catch {
    return null;
  }
}

export function dueMillis(card: MemoryCard): number {
  const due = Date.parse(card.dueAt);
  return Number.isFinite(due) ? due : 0;
}

export function stateInput(
  input: ReviewCommand,
  card: MemoryCard,
  successes: number,
): CardStateInput {
  return {
    ownerKey: input.ownerKey,
    cardId: input.cardId,
    deckId: input.deckId,
    fsrsJson: JSON.stringify(card),
    fsrsState: card.scheduleStatus,
    stability: card.stability,
    difficulty: card.difficulty,
    due: dueMillis(card),
    reps: card.reps,
    lapses: card.lapses,
    successes,
    updatedAt: input.now,
  };
}

export function loggedReview(input: {
  command: ReviewCommand;
  before: MemoryCard;
  after: MemoryCard;
  grade: number;
  retrievability: number | null;
  counts: number;
  revertsId: string | null;
}): ReviewInput {
  const { command, before, after } = input;
  return {
    clientEventId: command.clientEventId,
    cardId: command.cardId,
    deckId: command.deckId,
    userId: command.userId,
    deviceId: command.deviceId,
    reviewedAt: command.now,
    swipe: command.swipe,
    confidence: command.confidence,
    grade: input.grade,
    mode: command.mode,
    elapsedMs: command.elapsedMs,
    stabilityBefore: before.stability,
    difficultyBefore: before.difficulty,
    dueBefore: dueMillis(before),
    retrievability: input.retrievability,
    stateBefore: before.scheduleStatus,
    stabilityAfter: after.stability,
    difficultyAfter: after.difficulty,
    dueAfter: dueMillis(after),
    stateAfter: after.scheduleStatus,
    countsForSchedule: input.counts,
    revertsId: input.revertsId,
    variantId: command.variantId,
    variantKind: command.variantKind,
    confidencePhase: command.confidencePhase,
    autoGraded: command.autoGraded ? 1 : 0,
    holdout: command.holdout ? 1 : 0,
  };
}
