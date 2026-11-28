"use client";

import Link from "next/link";

import { useCardSwipe } from "../hooks/use-card-swipe";
import { useOfflineSync } from "../hooks/use-offline-sync";
import { useStudy } from "../hooks/use-study";
import { androidPulse } from "../lib/haptics";
import { CardStage } from "./card-stage";
import { Dock } from "./dock";
import { SessionEnd } from "./session-end";
import { ShareLink } from "./share-link";
import type { StudyBundle } from "../lib/types";

export function progressLabel(reviewed: number, queued: number): string {
  return `${reviewed + 1} of ${reviewed + queued}`;
}

export function StudyScreen({ bundle }: { bundle: StudyBundle }) {
  useOfflineSync();
  const study = useStudy(bundle);
  const swipe = useCardSwipe(study.model.phase === "answer", study.swipe, androidPulse);
  const count = progressLabel(study.model.reviewed, study.model.queue.length);
  if (!study.card || !study.face || study.model.phase === "done") {
    return (
      <SessionEnd
        reviewed={study.model.reviewed}
        leftOut={bundle.leftOut}
        title={bundle.title}
      />
    );
  }
  if (study.model.phase === "summary") {
    return (
      <RoundDone
        roundSize={study.model.roundSize}
        deckId={bundle.deckId}
        onContinue={study.keepGoing}
      />
    );
  }
  return <StudyPlay bundle={bundle} study={study} swipe={swipe} count={count} />;
}

function StudyPlay(props: {
  bundle: StudyBundle;
  study: ReturnType<typeof useStudy>;
  swipe: ReturnType<typeof useCardSwipe>;
  count: string;
}) {
  const { bundle, study, swipe, count } = props;
  const card = study.card;
  const face = study.face;
  const { phase } = study.model;
  if (!card || !face || phase === "done" || phase === "summary") return null;
  return (
    <main className="study-grid">
      <StudyBar shareUrl={bundle.shareUrl} title={bundle.title} />
      <Counter count={count} />
      <div
        data-testid="stage"
        className="stage h-full min-h-0 px-4 pb-3"
        style={{ touchAction: "pan-y" }}
        onPointerDown={swipe.down}
        onPointerMove={swipe.move}
        onPointerUp={swipe.up}
      >
        <CardStage
          face={face}
          showAnswer={answerVisible(
            phase,
            study.model.showAnswer,
            study.model.pendingSwipe,
          )}
          deckTitle={card.deckTitle}
          note={study.model.note}
          offset={swipe.offset}
          rotation={swipe.rotation}
          onReveal={study.reveal}
        />
      </div>
      <Dock
        phase={phase}
        face={face}
        attempt={study.model.attempt}
        gaps={["10 min", "1 day", "3 days", "6 days", "2 wk"]}
        canUndo={study.model.history.length > 0}
        onAttempt={study.setAttempt}
        onLock={study.lock}
        onReveal={study.reveal}
        onSwipe={study.swipe}
        onRate={(confidence) => {
          androidPulse();
          study.rate(confidence);
        }}
        onUndo={study.undo}
        onNext={study.next}
      />
    </main>
  );
}

function StudyBar(props: { shareUrl: string; title: string }) {
  return (
    <header className="flex items-center justify-between gap-3 px-4">
      <Link
        href="/"
        className="inline-flex min-h-12 items-center text-base font-semibold text-accent underline underline-offset-4 decoration-2"
      >
        Close
      </Link>
      <ShareLink url={props.shareUrl} title={props.title} />
    </header>
  );
}

function Counter({ count }: { count: string }) {
  const split = count.indexOf(" of ");
  const numeral = split === -1 ? count : count.slice(0, split);
  const total = split === -1 ? "" : count.slice(split + 4);
  return (
    <p
      aria-live="polite"
      data-testid="counter"
      className="flex items-baseline gap-3 border-b-4 border-ink px-4 pb-2"
    >
      <span className="sr-only">{`Card ${count}`}</span>
      <span className="count font-display text-accent" aria-hidden="true">
        {numeral}
      </span>
      <span className="text-base text-muted" aria-hidden="true">
        {`of ${total}`}
      </span>
    </p>
  );
}

function answerVisible(
  phase: string,
  showAnswer: boolean,
  pendingSwipe: "left" | "right" | null,
): boolean {
  if (showAnswer || phase === "feedback" || phase === "answer") return true;
  return phase === "rate" && pendingSwipe !== null;
}

function RoundDone(props: {
  roundSize: number;
  deckId: string;
  onContinue: () => void;
}) {
  const cards = props.roundSize === 1 ? "1 card" : `${props.roundSize} cards`;
  return (
    <section className="mx-auto grid min-h-dvh w-full max-w-xl content-start gap-4 p-4">
      <h1 className="font-display text-2xl font-semibold track">Round done</h1>
      <p className="text-base">You finished {cards} in this round.</p>
      <button
        type="button"
        data-tap
        className="min-h-14 bg-ink px-4 text-start text-base font-semibold text-card"
        onClick={props.onContinue}
      >
        Keep going
      </button>
      <Link
        href={`/c/${props.deckId}`}
        data-tap
        className="inline-flex min-h-14 items-center border-2 border-ink px-4 text-start text-base font-semibold"
      >
        Stop for now
      </Link>
    </section>
  );
}
