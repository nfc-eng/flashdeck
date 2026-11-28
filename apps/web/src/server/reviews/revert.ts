import {
  appendReview,
  deleteCardState,
  revertOf,
  reviewByClientEvent,
  saveCardState,
  scheduleRows,
  type AppDatabase,
  type ReviewInput,
  type ScheduleRow,
} from "@flashdeck/db";
import { replayCard, type FsrsGrade, type ScheduleEvent } from "@flashdeck/srs";

import { InputError } from "../guard/input";
import type { ReviewCommand } from "./command";
import { RETENTION, stateInput } from "./fields";

export async function revertAndStore(
  db: AppDatabase,
  input: ReviewCommand,
): Promise<{ id: string; duplicate: boolean }> {
  const targetId = input.revertsClientEventId;
  if (!targetId) throw new InputError("Undo needs the review it reverts.");
  const original = await reviewByClientEvent(db, input.deviceId, targetId);
  if (!original || original.cardId !== input.cardId) {
    throw new InputError("That review does not exist.");
  }
  const already = await revertOf(db, original.id);
  if (already) return { id: already, duplicate: true };
  const id = await appendReview(db, revertRow(input, original));
  await restoreState(db, input);
  return { id, duplicate: false };
}

async function restoreState(db: AppDatabase, input: ReviewCommand): Promise<void> {
  const events = (await scheduleRows(db, input.deviceId, input.cardId)).flatMap((row) =>
    toEvent(row),
  );
  const active = activeEvents(events);
  if (active.length === 0) {
    await deleteCardState(db, input.ownerKey, input.cardId);
    return;
  }
  const card = await replayCard({
    cardId: input.cardId,
    events,
    retention: RETENTION,
  });
  await saveCardState(db, stateInput(input, card, successes(active)));
}

function revertRow(
  input: ReviewCommand,
  original: NonNullable<Awaited<ReturnType<typeof reviewByClientEvent>>>,
): ReviewInput {
  return {
    clientEventId: input.clientEventId,
    cardId: input.cardId,
    deckId: input.deckId,
    userId: input.userId,
    deviceId: input.deviceId,
    reviewedAt: input.now,
    swipe: original.swipe,
    confidence: original.confidence,
    grade: original.grade,
    mode: original.mode,
    elapsedMs: 0,
    stabilityBefore: original.stabilityAfter,
    difficultyBefore: original.difficultyAfter,
    dueBefore: original.dueAfter,
    retrievability: original.retrievability,
    stateBefore: original.stateAfter,
    stabilityAfter: original.stabilityBefore,
    difficultyAfter: original.difficultyBefore,
    dueAfter: original.dueBefore,
    stateAfter: original.stateBefore,
    countsForSchedule: 0,
    revertsId: original.id,
    variantId: original.variantId,
    variantKind: original.variantKind,
    confidencePhase: original.confidencePhase,
    autoGraded: original.autoGraded,
    holdout: original.holdout,
  };
}

function toEvent(row: ScheduleRow): ScheduleEvent[] {
  const grade = asGrade(row.grade);
  if (!grade) return [];
  return [
    {
      id: row.id,
      cardId: row.cardId,
      reviewedAt: row.reviewedAt,
      grade,
      revertsId: row.revertsId,
      countsForSchedule: row.countsForSchedule === 1,
    },
  ];
}

function asGrade(value: number): FsrsGrade | null {
  if (value === 1 || value === 2 || value === 3 || value === 4) return value;
  return null;
}

function activeEvents(events: ScheduleEvent[]): ScheduleEvent[] {
  const reverted = new Set(
    events.flatMap((event) => (event.revertsId ? [event.revertsId] : [])),
  );
  return events.filter((event) => event.countsForSchedule && !reverted.has(event.id));
}

function successes(events: ScheduleEvent[]): number {
  let count = 0;
  for (const event of events) count = event.grade === 1 ? 0 : count + 1;
  return count;
}
