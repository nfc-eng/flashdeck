import { sql, type SQL } from "drizzle-orm";

import { newId } from "../ids";
import { many, run, type AppDatabase } from "../open";
import { asNumber, asText } from "./numbers";

export type ReviewInput = {
  clientEventId: string;
  cardId: string;
  deckId: string;
  userId: string | null;
  deviceId: string;
  reviewedAt: number;
  swipe: string;
  confidence: number;
  grade: number;
  mode: string;
  elapsedMs: number;
  stabilityBefore: number | null;
  difficultyBefore: number | null;
  dueBefore: number | null;
  retrievability: number | null;
  stateBefore: string | null;
  stabilityAfter: number | null;
  difficultyAfter: number | null;
  dueAfter: number | null;
  stateAfter: string | null;
  countsForSchedule: number;
  revertsId: string | null;
  variantId: string | null;
  variantKind: string | null;
  confidencePhase: string;
  autoGraded: number;
  holdout: number;
};

export type ReviewSnapshot = {
  id: string;
  clientEventId: string;
  cardId: string;
  deckId: string;
  swipe: string;
  confidence: number;
  grade: number;
  mode: string;
  stabilityBefore: number | null;
  difficultyBefore: number | null;
  dueBefore: number | null;
  retrievability: number | null;
  stateBefore: string | null;
  stabilityAfter: number | null;
  difficultyAfter: number | null;
  dueAfter: number | null;
  stateAfter: string | null;
  variantId: string | null;
  variantKind: string | null;
  confidencePhase: string;
  autoGraded: number;
  holdout: number;
};

const reviewColumns = `id, client_event_id, card_id, deck_id, swipe, confidence, grade, mode,
  stability_before, difficulty_before, due_before, retrievability, state_before,
  stability_after, difficulty_after, due_after, state_after,
  variant_id, variant_kind, confidence_phase, auto_graded, holdout`;

export async function appendReview(
  db: AppDatabase,
  input: ReviewInput,
): Promise<string> {
  const existing = await findReviewByEvent(db, input.deviceId, input.clientEventId);
  if (existing) return existing;
  const id = newId();
  try {
    await run(db, reviewInsert(id, input));
  } catch (error) {
    const again = await findReviewByEvent(db, input.deviceId, input.clientEventId);
    if (again) return again;
    throw error;
  }
  return id;
}

export async function findReviewByEvent(
  db: AppDatabase,
  deviceId: string,
  clientEventId: string,
): Promise<string | null> {
  const rows = await many<{ id: string }>(
    db,
    sql`select id from review_logs where device_id = ${deviceId} and client_event_id = ${clientEventId} limit 1`,
  );
  return rows[0]?.id ?? null;
}

export async function reviewByClientEvent(
  db: AppDatabase,
  deviceId: string,
  clientEventId: string,
): Promise<ReviewSnapshot | null> {
  const rows = await many<Record<string, unknown>>(
    db,
    sql`select ${sql.raw(reviewColumns)} from review_logs where device_id = ${deviceId} and client_event_id = ${clientEventId} limit 1`,
  );
  const row = rows[0];
  return row ? snapshot(row) : null;
}

export async function revertOf(
  db: AppDatabase,
  reviewId: string,
): Promise<string | null> {
  const rows = await many<{ id: string }>(
    db,
    sql`select id from review_logs where reverts_id = ${reviewId} limit 1`,
  );
  return rows[0]?.id ?? null;
}

export type ScheduleRow = {
  id: string;
  cardId: string;
  reviewedAt: number;
  grade: number;
  revertsId: string | null;
  countsForSchedule: number;
};

export async function scheduleRows(
  db: AppDatabase,
  deviceId: string,
  cardId: string,
): Promise<ScheduleRow[]> {
  const rows = await many<Record<string, unknown>>(
    db,
    sql`select id, card_id, reviewed_at, grade, reverts_id, counts_for_schedule from review_logs where device_id = ${deviceId} and card_id = ${cardId} order by reviewed_at asc`,
  );
  return rows.map((row) => scheduleRow(row));
}

function reviewInsert(id: string, input: ReviewInput): SQL {
  return sql`insert into review_logs (
    id, client_event_id, card_id, deck_id, user_id, device_id, reviewed_at, swipe, confidence, grade, mode, elapsed_ms,
    stability_before, difficulty_before, due_before, retrievability, state_before,
    stability_after, difficulty_after, due_after, state_after,
    counts_for_schedule, reverts_id, variant_id, variant_kind, confidence_phase, auto_graded, holdout
  ) values (
    ${id}, ${input.clientEventId}, ${input.cardId}, ${input.deckId}, ${input.userId}, ${input.deviceId}, ${input.reviewedAt},
    ${input.swipe}, ${input.confidence}, ${input.grade}, ${input.mode}, ${input.elapsedMs}, ${input.stabilityBefore},
    ${input.difficultyBefore}, ${input.dueBefore}, ${input.retrievability}, ${input.stateBefore}, ${input.stabilityAfter},
    ${input.difficultyAfter}, ${input.dueAfter}, ${input.stateAfter}, ${input.countsForSchedule}, ${input.revertsId},
    ${input.variantId}, ${input.variantKind}, ${input.confidencePhase}, ${input.autoGraded}, ${input.holdout}
  )`;
}

function snapshot(row: Record<string, unknown>): ReviewSnapshot {
  return {
    id: String(row.id),
    clientEventId: String(row.client_event_id),
    cardId: String(row.card_id),
    deckId: String(row.deck_id),
    swipe: String(row.swipe),
    confidence: asNumber(row.confidence) ?? 0,
    grade: asNumber(row.grade) ?? 0,
    mode: String(row.mode),
    stabilityBefore: asNumber(row.stability_before),
    difficultyBefore: asNumber(row.difficulty_before),
    dueBefore: asNumber(row.due_before),
    retrievability: asNumber(row.retrievability),
    stateBefore: asText(row.state_before),
    stabilityAfter: asNumber(row.stability_after),
    difficultyAfter: asNumber(row.difficulty_after),
    dueAfter: asNumber(row.due_after),
    stateAfter: asText(row.state_after),
    variantId: asText(row.variant_id),
    variantKind: asText(row.variant_kind),
    confidencePhase: String(row.confidence_phase),
    autoGraded: asNumber(row.auto_graded) ?? 0,
    holdout: asNumber(row.holdout) ?? 0,
  };
}

function scheduleRow(row: Record<string, unknown>): ScheduleRow {
  return {
    id: String(row.id),
    cardId: String(row.card_id),
    reviewedAt: asNumber(row.reviewed_at) ?? 0,
    grade: asNumber(row.grade) ?? 0,
    revertsId: asText(row.reverts_id),
    countsForSchedule: asNumber(row.counts_for_schedule) ?? 0,
  };
}
