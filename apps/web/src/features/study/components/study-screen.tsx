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

export function StudyScreen({ bundle }: { bundle: StudyBundle }) {
  useOfflineSync();
  const study = useStudy(bundle);
  const swipe = useCardSwipe(study.model.phase === "answer", study.swipe, androidPulse);
  const count = `${bundle.cards.length - study.model.queue.length + 1} of ${bundle.cards.length}`;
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
  if (!card || !face) return null;
  return (
    <main className="study-grid">
      <header className="flex items-center justify-between px-4 py-3">
        <Link href="/" className="min-h-12 min-w-12 content-center text-base">
          Close
        </Link>
        <p aria-live="polite">{count}</p>
        <ShareLink url={bundle.shareUrl} title={bundle.title} />
      </header>
      <div
        data-testid="stage"
        className="min-h-0"
        style={{ touchAction: "pan-y" }}
        onPointerDown={swipe.down}
        onPointerMove={swipe.move}
        onPointerUp={swipe.up}
      >
        <CardStage
          face={face}
          showAnswer={answerVisible(
            study.model.phase,
            study.model.showAnswer,
            study.model.pendingSwipe,
          )}
          deckTitle={card.deckTitle}
          note={study.model.note}
          offset={swipe.offset}
          rotation={swipe.rotation}
        />
      </div>
      <Dock
        phase={study.model.phase as "ask" | "answer" | "attempt" | "rate" | "feedback"}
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
    <section className="grid min-h-dvh place-items-center p-6">
      <div className="grid w-full max-w-sm gap-3">
        <h1 className="font-serif text-3xl">Round done</h1>
        <p className="text-base">You finished {cards} in this round.</p>
        <button
          type="button"
          data-tap
          className="min-h-12 bg-ink px-4 text-base text-card"
          onClick={props.onContinue}
        >
          Keep going
        </button>
        <Link
          href={`/c/${props.deckId}`}
          data-tap
          className="flex min-h-12 items-center justify-center border border-ink px-4 text-base"
        >
          Stop for now
        </Link>
      </div>
    </section>
  );
}
