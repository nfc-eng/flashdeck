import type { FsrsGrade } from "../grades/map-grade";
import { applyReview, emptyCard } from "./apply";
import type { MemoryCard } from "./types";

export type ScheduleEvent = {
  id: string;
  cardId: string;
  reviewedAt: number;
  grade: FsrsGrade;
  revertsId: string | null;
  countsForSchedule: boolean;
};

/** Rebuild a card by walking the append-only log. Reverted rows drop out. */
export async function replayCard(input: {
  cardId: string;
  events: ScheduleEvent[];
  retention: number;
}): Promise<MemoryCard> {
  const mine = input.events.filter((event) => event.cardId === input.cardId);
  const active = schedulable(mine);
  const started = active[0]?.reviewedAt ?? Date.now();
  let card = await emptyCard(input.cardId, new Date(started), input.retention);
  for (const event of active) {
    const applied = await applyReview({
      card,
      grade: event.grade,
      now: new Date(event.reviewedAt),
      retention: input.retention,
    });
    card = applied.card;
  }
  return card;
}

function schedulable(events: ScheduleEvent[]): ScheduleEvent[] {
  const reverted = new Set(
    events.flatMap((event) => (event.revertsId ? [event.revertsId] : [])),
  );
  return events.filter((event) => event.countsForSchedule && !reverted.has(event.id));
}
