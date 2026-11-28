"use client";

import type { Confidence } from "@flashdeck/srs";

import type { Face } from "../lib/face";
import { RatingStrip } from "./rating-strip";

export function Dock(props: {
  phase: "ask" | "answer" | "rate" | "attempt" | "feedback";
  face: Face;
  attempt: string;
  gaps: string[];
  canUndo: boolean;
  onAttempt: (value: string) => void;
  onLock: () => void;
  onReveal: () => void;
  onSwipe: (swipe: "left" | "right") => void;
  onRate: (confidence: Confidence) => void;
  onUndo: () => void;
  onNext: () => void;
}) {
  return (
    <div data-dock className="dock grid items-start gap-2 px-4">
      <UndoButton disabled={!props.canUndo} onUndo={props.onUndo} />
      <DockStep {...props} />
    </div>
  );
}

function UndoButton({ disabled, onUndo }: { disabled: boolean; onUndo: () => void }) {
  return (
    <div className="flex min-h-12 items-center">
      <button
        type="button"
        data-testid="undo"
        className={`h-12 min-w-12 px-3 text-base ${disabled ? "invisible" : ""}`}
        disabled={disabled}
        onClick={onUndo}
      >
        Undo
      </button>
    </div>
  );
}

function DockStep(props: {
  phase: "ask" | "answer" | "rate" | "attempt" | "feedback";
  face: Face;
  attempt: string;
  gaps: string[];
  onAttempt: (value: string) => void;
  onLock: () => void;
  onReveal: () => void;
  onSwipe: (swipe: "left" | "right") => void;
  onRate: (confidence: Confidence) => void;
  onNext: () => void;
}) {
  if (props.phase === "rate")
    return <RatingStrip gaps={props.gaps} showGaps onRate={props.onRate} />;
  if (props.phase === "ask") {
    return (
      <button
        type="button"
        data-testid="show-answer"
        className="min-h-14 bg-ink px-4 text-start text-base font-semibold text-card"
        onClick={props.onReveal}
      >
        Show answer
      </button>
    );
  }
  if (props.phase === "answer") return <GradeButtons onSwipe={props.onSwipe} />;
  if (props.phase === "attempt") {
    return (
      <Attempt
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
      className="min-h-14 bg-ink px-4 text-start text-base font-semibold text-card"
      onClick={props.onNext}
    >
      Next card
    </button>
  );
}

function GradeButtons({ onSwipe }: { onSwipe: (swipe: "left" | "right") => void }) {
  return (
    <div className="-mx-4 grid grid-cols-2 divide-x-2 divide-ink border-y-2 border-ink">
      <button
        type="button"
        data-testid="miss"
        className="min-h-14 bg-transparent px-4 text-center text-lg font-semibold text-miss focus-visible:bg-miss-bg active:bg-miss-bg"
        onClick={() => onSwipe("left")}
      >
        {"Didn't get it"}
      </button>
      <button
        type="button"
        data-testid="got-it"
        className="min-h-14 bg-transparent px-4 text-center text-lg font-semibold text-good focus-visible:bg-good-bg active:bg-good-bg"
        onClick={() => onSwipe("right")}
      >
        Got it
      </button>
    </div>
  );
}

function Attempt(props: {
  face: Face;
  attempt: string;
  onAttempt: (value: string) => void;
  onLock: () => void;
}) {
  if (props.face.choices) {
    return (
      <div className="grid gap-1">
        {props.face.choices.map((choice) => (
          <button
            key={choice}
            type="button"
            data-testid="choice"
            className="min-h-11 border-2 border-ink bg-card px-3 text-start text-base font-normal"
            onClick={() => {
              props.onAttempt(choice);
              props.onLock();
            }}
          >
            {choice}
          </button>
        ))}
      </div>
    );
  }
  return (
    <div className="grid gap-2">
      <label className="text-base" htmlFor="prediction">
        What does this print?
      </label>
      <textarea
        id="prediction"
        data-testid="prediction"
        className="min-h-12 border-2 border-ink bg-card p-3 font-mono text-base"
        value={props.attempt}
        onChange={(event) => props.onAttempt(event.target.value)}
      />
      <button
        type="button"
        data-testid="lock-answer"
        className="min-h-14 bg-ink px-4 text-start text-base font-semibold text-card"
        onClick={props.onLock}
      >
        Lock answer
      </button>
    </div>
  );
}
