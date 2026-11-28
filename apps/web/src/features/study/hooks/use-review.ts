"use client";

import type { Confidence } from "@flashdeck/srs";

import { androidPulse } from "../lib/haptics";
import type { SwipeSide } from "../lib/present/screen";
import type { useStudy } from "./use-study";
import { useCardExit } from "./use-card-exit";
import { useStudyKeys } from "./use-study-keys";

type Study = ReturnType<typeof useStudy>;

export function useReview(study: Study) {
  const motion = useCardExit();
  const rate = (confidence: Confidence) =>
    rateCard(study.model.pendingSwipe, motion.play, study.rate, confidence);
  useStudyKeys({
    phase: study.model.phase,
    canUndo: study.model.history.length > 0,
    onReveal: study.reveal,
    onSwipe: study.swipe,
    onRate: rate,
    onUndo: study.undo,
  });
  return {
    exit: motion.exit,
    rate,
    onNext: () => motion.play(study.model.pendingSwipe ?? "right", study.next),
  };
}

function rateCard(
  pending: SwipeSide | null,
  play: (side: SwipeSide, go: () => void) => void,
  rate: (confidence: Confidence) => void,
  confidence: Confidence,
) {
  androidPulse();
  if (!pending) {
    rate(confidence);
    return;
  }
  play(pending, () => rate(confidence));
}
