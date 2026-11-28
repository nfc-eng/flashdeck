"use client";

import { useMemo, useRef, useState } from "react";

import type { Confidence } from "@flashdeck/srs";

import { advance, rateLocked, undoModel } from "../lib/advance";
import { faceFor, type Face } from "../lib/face";
import { gradeAttempt, gradeReview } from "../lib/grade-attempt";
import { openModel, type Model } from "../lib/machine";
import { remember, type ReviewPayload } from "../lib/offline";
import type { StudyBundle, StudyCard } from "../lib/types";

type Logged = { clientEventId: string; cardId: string; deckId: string };

export function useStudy(bundle: StudyBundle) {
  const ids = bundle.cards.map((card) => card.id).join("\n");
  const [queueIds, setQueueIds] = useState(ids);
  const [model, setModel] = useState<Model>(() => initialModel(bundle));
  const next = syncedQueue(queueIds, ids, model, bundle);
  if (next) {
    setQueueIds(next.queueIds);
    setModel(next.model);
  }
  const logged = useRef<Logged[]>([]);
  const card = model.queue[0] ?? null;
  const face = useMemo(() => (card ? faceOf(bundle, card) : null), [bundle, card]);

  return {
    model,
    card,
    face,
    reveal: () => setModel((current) => ({ ...current, phase: "answer" })),
    setAttempt: (attempt: string) => setModel((current) => ({ ...current, attempt })),
    lock: () =>
      setModel((current) => ({ ...current, phase: "rate", showAnswer: false })),
    swipe: (swipe: "left" | "right") =>
      setModel((current) => ({ ...current, phase: "rate", pendingSwipe: swipe })),
    rate: (confidence: Confidence) => {
      if (!card || !face) return;
      rateCard({
        bundle,
        model,
        card,
        face,
        confidence,
        logged: logged.current,
        setModel,
      });
    },
    next: () =>
      setModel((current) =>
        advance(current, current.pendingSwipe ?? "right", current.note, true),
      ),
    undo: () => {
      const last = logged.current.pop();
      if (last) void remember(revertPayload(last));
      setModel((current) => undoModel(current));
    },
    keepGoing: () =>
      setModel((current) => ({
        ...current,
        phase: face?.autoGraded ? "attempt" : "ask",
        showAnswer: false,
      })),
  };
}

function initialModel(bundle: StudyBundle): Model {
  const first = bundle.cards[0];
  return openModel(
    bundle.cards,
    Boolean(first && faceOf(bundle, first).autoGraded),
    15,
  );
}

function syncedQueue(
  queueIds: string,
  ids: string,
  model: Model,
  bundle: StudyBundle,
): { queueIds: string; model: Model } | null {
  if (queueIds === ids) return null;
  return { queueIds: ids, model: withoutMissing(model, bundle) };
}

function withoutMissing(model: Model, bundle: StudyBundle): Model {
  const allowed = new Set(bundle.cards.map((card) => card.id));
  const queue = model.queue.filter((card) => allowed.has(card.id));
  if (queue.length === model.queue.length) return model;
  const head = queue[0];
  if (head?.id === model.queue[0]?.id) return { ...model, queue };
  return openModel(
    queue,
    Boolean(head && faceOf(bundle, head).autoGraded),
    model.roundSize,
  );
}

function rateCard(input: {
  bundle: StudyBundle;
  model: Model;
  card: StudyCard;
  face: Face;
  confidence: Confidence;
  logged: Logged[];
  setModel: (update: (current: Model) => Model) => void;
}): void {
  const { bundle, model, card, face, confidence, logged, setModel } = input;
  const swipe = model.pendingSwipe ?? gradeAttempt(face.answer, model.attempt);
  const clientEventId = crypto.randomUUID();
  logged.push({ clientEventId, cardId: card.id, deckId: bundle.deckId });
  void remember(
    reviewPayload({ bundle, card, face, swipe, confidence, clientEventId }),
  );
  setModel((current) => applyRate(current, swipe, confidence));
}

function faceOf(bundle: StudyBundle, card: StudyCard): Face {
  return faceFor({
    card,
    variants: bundle.variants.filter((variant) => variant.cardId === card.id),
    roll: card.roll,
    pick: card.pick,
    weakness: {},
    forcedKind: bundle.forcedKind,
  });
}

function applyRate(
  model: Model,
  swipe: "left" | "right",
  confidence: Confidence,
): Model {
  const note =
    swipe === "left" && confidence >= 3
      ? "You were sure, and the answer was different. This card comes back in a few cards."
      : null;
  if (model.pendingSwipe === null) return rateLocked(model, swipe, note);
  return advance({ ...model, pendingSwipe: swipe }, swipe, note, false);
}

function reviewPayload(input: {
  bundle: StudyBundle;
  card: StudyCard;
  face: Face;
  swipe: "left" | "right";
  confidence: Confidence;
  clientEventId: string;
}): ReviewPayload {
  const { bundle, card, face, swipe, confidence, clientEventId } = input;
  return {
    clientEventId,
    cardId: card.id,
    deckId: bundle.deckId,
    swipe,
    confidence,
    grade: gradeReview(card, swipe, confidence),
    mode: face.autoGraded ? "typed" : "swipe",
    elapsedMs: 0,
    variantId: face.variantId,
    variantKind: face.holdout ? null : face.kind,
    confidencePhase: face.autoGraded ? "pre" : "post",
    autoGraded: face.autoGraded,
    holdout: face.holdout,
    revertsClientEventId: null,
  };
}

function revertPayload(last: Logged): ReviewPayload {
  return {
    clientEventId: crypto.randomUUID(),
    cardId: last.cardId,
    deckId: last.deckId,
    swipe: "left",
    confidence: 1,
    grade: 1,
    mode: "swipe",
    elapsedMs: 0,
    variantId: null,
    variantKind: null,
    confidencePhase: "post",
    autoGraded: false,
    holdout: false,
    revertsClientEventId: last.clientEventId,
  };
}
