import { Rating } from "ts-fsrs";

import type { FsrsGrade } from "../grades/map-grade";
import { freezeCard, thawCard } from "./freeze";
import { predictRecall } from "./recall";
import { schedulerFor } from "./scheduler";
import type { MemoryCard } from "./types";

const ratings = {
  1: Rating.Again,
  2: Rating.Hard,
  3: Rating.Good,
  4: Rating.Easy,
} as const;

export type AppliedReview = {
  card: MemoryCard;
  retrievability: number | null;
};

/** Run one FSRS review and return the next card plus the recall prediction from before it. */
export async function applyReview(input: {
  card: MemoryCard;
  grade: FsrsGrade;
  now: Date;
  retention: number;
}): Promise<AppliedReview> {
  const scheduler = await schedulerFor(input.retention);
  const current = thawCard(input.card);
  const retrievability = predictRecall(scheduler, input.card, input.now);
  const result = scheduler.review({
    card: current,
    grade: ratings[input.grade],
    now: input.now,
  } as never);
  return { card: freezeCard(result.card), retrievability };
}

/** A new card whose id matches the Flashdeck card, not the scheduler's random id. */
export async function emptyCard(
  cardId: string,
  now: Date,
  retention: number,
): Promise<MemoryCard> {
  const scheduler = await schedulerFor(retention);
  const created = scheduler.newCard({ now });
  return freezeCard({ ...created, cardId });
}
