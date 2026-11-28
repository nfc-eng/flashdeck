import {
  appendReview,
  cardState,
  saveCardState,
  type AppDatabase,
} from "@flashdeck/db";
import { applyReview, emptyCard, mapGrade, type MemoryCard } from "@flashdeck/srs";

import type { ReviewCommand } from "./command";
import { loggedReview, parseCard, RETENTION, stateInput } from "./fields";

export async function applyAndStore(
  db: AppDatabase,
  input: ReviewCommand,
): Promise<{ id: string; duplicate: boolean }> {
  const stored = await cardState(db, input.ownerKey, input.cardId);
  const before = await previousCard(input, stored?.fsrs_json ?? null);
  const successes = stored?.successes ?? 0;
  const grade = mapGrade({
    swipe: input.swipe,
    confidence: input.confidence,
    priorSuccesses: successes,
  });
  if (input.cram) return storeUnchanged(db, input, before, grade);
  const applied = await applyReview({
    card: before,
    grade,
    now: new Date(input.now),
    retention: RETENTION,
  });
  const id = await appendReview(
    db,
    loggedReview({
      command: input,
      before,
      after: applied.card,
      grade,
      retrievability: applied.retrievability,
      counts: 1,
      revertsId: null,
    }),
  );
  const nextSuccesses = input.swipe === "right" ? successes + 1 : 0;
  await saveCardState(db, stateInput(input, applied.card, nextSuccesses));
  return { id, duplicate: false };
}

async function previousCard(
  input: ReviewCommand,
  json: string | null,
): Promise<MemoryCard> {
  const parsed = json ? parseCard(json, input.cardId) : null;
  if (parsed) return parsed;
  return emptyCard(input.cardId, new Date(input.now), RETENTION);
}

async function storeUnchanged(
  db: AppDatabase,
  input: ReviewCommand,
  before: MemoryCard,
  grade: number,
): Promise<{ id: string; duplicate: boolean }> {
  const id = await appendReview(
    db,
    loggedReview({
      command: input,
      before,
      after: before,
      grade,
      retrievability: null,
      counts: 0,
      revertsId: null,
    }),
  );
  return { id, duplicate: false };
}
