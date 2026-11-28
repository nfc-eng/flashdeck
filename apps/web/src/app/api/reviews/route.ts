import { appendReview, type ReviewInput } from "@flashdeck/db";

import { database } from "@/server/db";
import { owner } from "@/server/owner";

type Body = Record<string, string | number | boolean | null>;

export async function POST(request: Request) {
  const body = (await request.json()) as Body;
  const who = await owner();
  await appendReview(await database(), reviewFrom(body, who));
  return Response.json({ ok: true });
}

function reviewFrom(
  body: Body,
  who: { userId: string | null; deviceId: string },
): ReviewInput {
  return {
    clientEventId: text(body.clientEventId, crypto.randomUUID()),
    cardId: text(body.cardId, ""),
    deckId: text(body.deckId, ""),
    userId: who.userId,
    deviceId: who.deviceId,
    reviewedAt: Date.now(),
    swipe: text(body.swipe, "left"),
    confidence: Number(body.confidence ?? 1),
    grade: Number(body.grade ?? 1),
    mode: text(body.mode, "swipe"),
    elapsedMs: Number(body.elapsedMs ?? 0),
    stabilityBefore: null,
    difficultyBefore: null,
    dueBefore: null,
    retrievability: null,
    stateBefore: null,
    countsForSchedule: body.cram === true ? 0 : 1,
    revertsId: null,
    variantId: optionalText(body.variantId),
    variantKind: optionalText(body.variantKind),
    confidencePhase: text(body.confidencePhase, "post"),
    autoGraded: body.autoGraded === true ? 1 : 0,
    holdout: body.holdout === true ? 1 : 0,
  };
}

function text(value: Body[string] | undefined, fallback: string): string {
  return typeof value === "string" && value ? value : fallback;
}

function optionalText(value: Body[string] | undefined): string | null {
  return typeof value === "string" && value ? value : null;
}
