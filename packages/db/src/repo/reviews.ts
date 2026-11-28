import { sql } from "drizzle-orm";

import { newId } from "../ids";
import { many, run, type AppDatabase } from "../open";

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
  countsForSchedule: number;
  revertsId: string | null;
  variantId: string | null;
  variantKind: string | null;
  confidencePhase: string;
  autoGraded: number;
  holdout: number;
};

export async function appendReview(
  db: AppDatabase,
  input: ReviewInput,
): Promise<string> {
  const id = newId();
  await run(
    db,
    sql`insert into review_logs (
    id, client_event_id, card_id, deck_id, user_id, device_id, reviewed_at, swipe, confidence, grade, mode, elapsed_ms,
    stability_before, difficulty_before, due_before, retrievability, state_before, counts_for_schedule, reverts_id,
    variant_id, variant_kind, confidence_phase, auto_graded, holdout
  ) values (
    ${id}, ${input.clientEventId}, ${input.cardId}, ${input.deckId}, ${input.userId}, ${input.deviceId}, ${input.reviewedAt},
    ${input.swipe}, ${input.confidence}, ${input.grade}, ${input.mode}, ${input.elapsedMs}, ${input.stabilityBefore},
    ${input.difficultyBefore}, ${input.dueBefore}, ${input.retrievability}, ${input.stateBefore}, ${input.countsForSchedule},
    ${input.revertsId}, ${input.variantId}, ${input.variantKind}, ${input.confidencePhase}, ${input.autoGraded}, ${input.holdout}
  )`,
  );
  return id;
}

export async function gradesForDevice(
  db: AppDatabase,
  deviceId: string,
): Promise<{ variant_kind: string | null; grade: number; holdout: number }[]> {
  return many(
    db,
    sql`select variant_kind, grade, holdout from review_logs where device_id = ${deviceId} and reverts_id is null`,
  );
}
