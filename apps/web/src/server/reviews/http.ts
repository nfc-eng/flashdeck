import { reviewBucketKey, takeReviewToken, type AppDatabase } from "@flashdeck/db";

import type { Identity } from "../owner";
import { ownerKey } from "../owner";
import { InputError, parseReview, type ReviewBody } from "../guard/input";
import { readJson } from "../guard/json";
import type { ReviewCommand } from "./command";
import { recordReview } from "./record";

export async function reviewResponse(
  request: Request,
  who: Identity,
  db: AppDatabase,
): Promise<Response> {
  if (who.rejected) return json({ error: "Sign-in cookie was rejected." }, 401);
  try {
    const body = parseReview(await readJson(request));
    const allowed = await takeReviewToken(
      db,
      reviewBucketKey(body.deckId, who.deviceId),
      Date.now(),
    );
    if (!allowed) return tooMany();
    const saved = await recordReview(db, commandFrom(body, who));
    return json({ ok: true, id: saved.id, duplicate: saved.duplicate }, 200);
  } catch (error) {
    if (error instanceof InputError) return json({ error: error.message }, 400);
    throw error;
  }
}

function tooMany(): Response {
  return Response.json(
    { error: "Too many requests." },
    { status: 429, headers: { "retry-after": "1" } },
  );
}

function commandFrom(body: ReviewBody, who: Identity): ReviewCommand {
  return {
    clientEventId: body.clientEventId,
    cardId: body.cardId,
    deckId: body.deckId,
    userId: who.userId,
    deviceId: who.deviceId,
    ownerKey: ownerKey(who),
    now: Date.now(),
    swipe: body.swipe,
    confidence: confidence(body.confidence),
    mode: body.mode,
    elapsedMs: body.elapsedMs,
    variantId: body.variantId ?? null,
    variantKind: body.variantKind ?? null,
    confidencePhase: body.confidencePhase ?? "post",
    autoGraded: body.autoGraded ?? false,
    holdout: body.holdout ?? false,
    cram: body.cram ?? body.mode === "cram",
    revertsClientEventId: body.revertsClientEventId ?? null,
  };
}

function confidence(value: number): 1 | 2 | 3 | 4 | 5 {
  if (value === 1 || value === 2 || value === 3 || value === 4 || value === 5)
    return value;
  throw new InputError("Review input is invalid.");
}

function json(body: unknown, status: number): Response {
  return Response.json(body, { status });
}
