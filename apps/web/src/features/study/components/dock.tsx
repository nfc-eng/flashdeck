"use client";

import type { Confidence } from "@flashdeck/srs";

import type { Face } from "../lib/face";
import { RATING_GAPS, type SwipeSide } from "../lib/present/screen";
import { AttemptDock } from "./attempt-dock";
import { GradeButtons } from "./grade-buttons";
import { RatingStrip } from "./rating-strip";
import { UndoRow } from "./undo-row";

export function Dock(props: {
  phase: "ask" | "answer" | "rate" | "attempt" | "feedback";
  face: Face;
  attempt: string;
  canUndo: boolean;
  onAttempt: (value: string) => void;
  onLock: () => void;
  onReveal: () => void;
  onSwipe: (swipe: SwipeSide) => void;
  onRate: (confidence: Confidence) => void;
  onUndo: () => void;
  onNext: () => void;
}) {
  if (props.phase === "rate") {
    return (
      <div data-dock className="dock grid px-4 pt-3">
        <RatingStrip
          gaps={RATING_GAPS}
          canUndo={props.canUndo}
          onUndo={props.onUndo}
          onRate={props.onRate}
        />
      </div>
    );
  }
  return (
    <div data-dock className="dock grid px-4 pt-3">
      <UndoRow disabled={!props.canUndo} onUndo={props.onUndo} />
      <DockStep {...props} />
    </div>
  );
}

function DockStep(props: {
  phase: "ask" | "answer" | "rate" | "attempt" | "feedback";
  face: Face;
  attempt: string;
  onAttempt: (value: string) => void;
  onLock: () => void;
  onReveal: () => void;
  onSwipe: (swipe: SwipeSide) => void;
  onNext: () => void;
}) {
  if (props.phase === "ask") return <ShowAnswer onReveal={props.onReveal} />;
  if (props.phase === "answer") return <GradeButtons onSwipe={props.onSwipe} />;
  if (props.phase === "attempt") {
    return (
      <AttemptDock
        face={props.face}
        attempt={props.attempt}
        onAttempt={props.onAttempt}
        onLock={props.onLock}
      />
    );
  }
  return (
    <button
      type="button"
      data-testid="next-card"
      className="min-h-14 bg-ink px-4 text-start text-base font-semibold text-card hover:bg-accent active:bg-accent"
      onClick={props.onNext}
    >
      Next card
    </button>
  );
}

function ShowAnswer({ onReveal }: { onReveal: () => void }) {
  return (
    <button
      type="button"
      data-testid="show-answer"
      className="flex min-h-14 items-center justify-between bg-ink px-4 text-base font-semibold text-card hover:bg-accent active:bg-accent"
      onClick={onReveal}
    >
      Show answer
      <span className="hint border-2 border-ink bg-paper px-1 font-mono text-sm text-muted">
        Space
      </span>
    </button>
  );
}
