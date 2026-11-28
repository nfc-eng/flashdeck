"use client";

import { useMemo, useRef, useState } from "react";

import type { Confidence } from "@flashdeck/srs";

import { advance, commitAttempt, undoModel } from "../lib/advance";
import { faceFor, type Face } from "../lib/face";
import { gradeAttempt, gradeReview } from "../lib/grade-attempt";
import { openModel, type Model } from "../lib/machine";
import { remember, type ReviewPayload } from "../lib/offline";
import type { StudyBundle, StudyCard } from "../lib/types";
import { placeModel, rememberPlace, useStoredReviewed } from "./session-progress";

type Logged = { clientEventId: string; cardId: string; deckId: string };

export function useStudy(bundle: StudyBundle) {
  const first = bundle.cards[0];
  const [model, setModel] = useState<Model>(() =>
    openModel(bundle.cards, Boolean(first && faceOf(bundle, first).autoGraded), 15),
  );
  const logged = useRef<Logged[]>([]);
  const card = model.queue[0] ?? null;
  const face = useMemo(() => (card ? faceOf(bundle, card) : null), [bundle, card]);
  const stored = useStoredReviewed(
    bundle.deckId,
    model.queue.map((item) => item.id),
  );
  const placed = stored > model.reviewed ? { ...model, reviewed: stored } : model;

  return {
    model: placed,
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
    next: () => setModel((current) => stepNext(bundle.deckId, current)),
    undo: () => {
      const last = logged.current.pop();
      if (last) void remember(revertPayload(last));
      setModel((current) => rememberPlace(bundle.deckId, undoModel(current)));
    },
    keepGoing: () =>
      setModel((current) => ({
        ...current,
        phase: face?.autoGraded ? "attempt" : "ask",
        showAnswer: false,
      })),
  };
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
  setModel((current) => {
    const next = applyRate(placeModel(current, bundle.deckId), swipe, confidence);
    return rememberPlace(bundle.deckId, next);
  });
}

function stepNext(deckId: string, current: Model): Model {
  const placed = placeModel(current, deckId);
  const swipe = placed.pendingSwipe ?? "right";
  return rememberPlace(deckId, advance(placed, swipe, true));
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
  if (model.pendingSwipe === null) return commitAttempt(model, swipe, note);
  return advance({ ...model, pendingSwipe: swipe }, swipe, false);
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
