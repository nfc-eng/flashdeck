"use client";

import { useGesture } from "../hooks/use-gesture";
import { useReview } from "../hooks/use-review";
import { useStudy } from "../hooks/use-study";
import { roundTally } from "../lib/present/screen";
import type { StudyBundle } from "../lib/types";
import { CardStage } from "./card-stage";
import { Counter, StudyHeader } from "./counter";
import { Dock } from "./dock";
import { Stack } from "./stack";
import { NothingDue, RoundDone, SessionDone } from "./study-states";

type Study = ReturnType<typeof useStudy>;
type Gesture = ReturnType<typeof useGesture>;
type Review = ReturnType<typeof useReview>;

export function StudyScreen({ bundle }: { bundle: StudyBundle }) {
  const study = useStudy(bundle);
  const gesture = useGesture(study.model.phase === "answer", study.swipe);
  const review = useReview(study);
  if (study.model.phase === "summary") return <RoundView study={study} />;
  if (!study.card || !study.face || study.model.phase === "done") {
    return finished(bundle.title, study.model.reviewed);
  }
  return <Session bundle={bundle} study={study} gesture={gesture} review={review} />;
}

function finished(title: string, reviewed: number) {
  if (reviewed === 0) return <NothingDue title={title} />;
  return <SessionDone reviewed={reviewed} />;
}

function RoundView({ study }: { study: Study }) {
  const tally = roundTally(
    study.model.history.map((row) => row.pendingSwipe),
    study.model.roundSize,
  );
  return (
    <RoundDone
      cards={study.model.roundSize}
      hits={tally?.hits ?? null}
      misses={tally?.misses ?? null}
      warn={tally?.warn ?? false}
      onContinue={study.keepGoing}
    />
  );
}

function Session(props: {
  bundle: StudyBundle;
  study: Study;
  gesture: Gesture;
  review: Review;
}) {
  const card = props.study.card;
  const face = props.study.face;
  if (!card || !face) return null;
  const index = props.bundle.cards.length - props.study.model.queue.length + 1;
  return (
    <main className="study-grid">
      <StudyHeader bundle={props.bundle} online={props.gesture.online} />
      <Counter index={index} total={props.bundle.cards.length} />
      <div
        data-testid="stage"
        className="stage"
        onPointerDown={props.gesture.swipe.down}
        onPointerMove={props.gesture.swipe.move}
        onPointerUp={props.gesture.swipe.up}
      >
        <Stack remaining={props.study.model.queue.length}>
          <CardStage
            key={`${card.id}-${props.study.model.reviewed}`}
            face={face}
            showAnswer={answerVisible(props.study)}
            deckTitle={card.deckTitle}
            phase={props.study.model.phase}
            pending={props.study.model.pendingSwipe}
            attempt={props.study.model.attempt}
            offset={props.gesture.swipe.offset}
            rotation={props.gesture.swipe.rotation}
            dragging={props.gesture.swipe.dragging}
            exit={props.review.exit}
          />
        </Stack>
      </div>
      <Dock
        phase={dockPhase(props.study.model.phase)}
        face={face}
        attempt={props.study.model.attempt}
        canUndo={props.study.model.history.length > 0}
        onAttempt={props.study.setAttempt}
        onLock={props.study.lock}
        onReveal={props.study.reveal}
        onSwipe={props.study.swipe}
        onRate={props.review.rate}
        onUndo={props.study.undo}
        onNext={props.review.onNext}
      />
    </main>
  );
}

function answerVisible(study: Study): boolean {
  const { phase, showAnswer, pendingSwipe } = study.model;
  if (showAnswer || phase === "feedback" || phase === "answer") return true;
  return phase === "rate" && pendingSwipe !== null;
}

function dockPhase(phase: Study["model"]["phase"]) {
  if (phase === "summary" || phase === "done") return "ask" as const;
  return phase;
}
