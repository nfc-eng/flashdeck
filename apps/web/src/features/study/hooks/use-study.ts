"use client";

import { useMemo, useState } from "react";

import { mapGrade, type Confidence } from "@flashdeck/srs";

import { advance, undoModel } from "../lib/advance";
import { faceFor, type Face } from "../lib/face";
import { gradeAttempt } from "../lib/grade-attempt";
import { openModel, type Model } from "../lib/machine";
import type { StudyBundle } from "../lib/types";

export function useStudy(bundle: StudyBundle) {
  const first = bundle.cards[0];
  const [model, setModel] = useState<Model>(() =>
    openModel(bundle.cards, Boolean(first && faceOf(bundle, first).autoGraded), 15),
  );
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
      const swipe = model.pendingSwipe ?? gradeAttempt(face.answer, model.attempt);
      const grade = mapGrade({ swipe, confidence, priorSuccesses: 0 });
      persist({ deckId: bundle.deckId, card, face, swipe, confidence, grade });
      setModel((current) => applyRate(current, swipe, confidence));
    },
    next: () =>
      setModel((current) =>
        advance(current, current.pendingSwipe ?? "right", current.note, true),
      ),
    undo: () => setModel((current) => undoModel(current)),
    keepGoing: () =>
      setModel((current) => ({
        ...current,
        phase: face?.autoGraded ? "attempt" : "ask",
        showAnswer: false,
      })),
  };
}

function faceOf(bundle: StudyBundle, card: StudyBundle["cards"][number]): Face {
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
  if (model.pendingSwipe === null) {
    return { ...model, showAnswer: true, phase: "feedback", pendingSwipe: swipe, note };
  }
  return advance({ ...model, pendingSwipe: swipe }, swipe, note, false);
}

function persist(input: {
  deckId: string;
  card: StudyBundle["cards"][number];
  face: Face;
  swipe: "left" | "right";
  confidence: Confidence;
  grade: number;
}): void {
  const { deckId, card, face, swipe, confidence, grade } = input;
  void fetch("/api/reviews", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      cardId: card.id,
      deckId,
      swipe,
      confidence,
      grade,
      mode: face.autoGraded ? "typed" : "swipe",
      elapsedMs: 0,
      variantId: face.variantId,
      variantKind: face.holdout ? null : face.kind,
      confidencePhase: face.autoGraded ? "pre" : "post",
      autoGraded: face.autoGraded,
      holdout: face.holdout,
    }),
  });
}
