import { findReviewByEvent, type AppDatabase } from "@flashdeck/db";

import { applyAndStore } from "./apply";
import type { ReviewCommand } from "./command";
import { revertAndStore } from "./revert";

export async function recordReview(
  db: AppDatabase,
  input: ReviewCommand,
): Promise<{ id: string; duplicate: boolean }> {
  const existing = await findReviewByEvent(db, input.deviceId, input.clientEventId);
  if (existing) return { id: existing, duplicate: true };
  if (input.revertsClientEventId) return revertAndStore(db, input);
  return applyAndStore(db, input);
}
