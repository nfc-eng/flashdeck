"use client";

import Link from "next/link";

import { useCardSwipe } from "../hooks/use-card-swipe";
import { useHiddenCardIds, useOfflineSync } from "../hooks/use-offline-sync";
import { useStudy } from "../hooks/use-study";
import { androidPulse } from "../lib/haptics";
import { CardStage } from "./card-stage";
import { Dock } from "./dock";
import { ShareLink } from "./share-link";
import type { StudyBundle } from "../lib/types";

export function StudyScreen({ bundle }: { bundle: StudyBundle }) {
  const hidden = useHiddenCardIds(bundle.deckId);
  useOfflineSync();
  return (
    <StudySession bundle={{ ...bundle, cards: visibleCards(bundle.cards, hidden) }} />
  );
}

function visibleCards(
  cards: StudyBundle["cards"],
  hidden: string[],
): StudyBundle["cards"] {
  if (hidden.length === 0) return cards;
  const drop = new Set(hidden);
  return cards.filter((card) => !drop.has(card.id));
}

function StudySession({ bundle }: { bundle: StudyBundle }) {
  const study = useStudy(bundle);
  const swipe = useCardSwipe(study.model.phase === "answer", study.swipe, androidPulse);
  const count = `${bundle.cards.length - study.model.queue.length + 1} of ${bundle.cards.length}`;
  if (!study.card || !study.face || study.model.phase === "done") {
    return <Done title={bundle.title} />;
  }
  if (study.model.phase === "summary")
    return <RoundDone onContinue={study.keepGoing} />;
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
          face={study.face}
          showAnswer={answerVisible(
            study.model.phase,
            study.model.showAnswer,
            study.model.pendingSwipe,
          )}
          deckTitle={study.card.deckTitle}
          note={study.model.note}
          offset={swipe.offset}
          rotation={swipe.rotation}
        />
      </div>
      <Dock
        phase={study.model.phase}
        face={study.face}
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

function RoundDone({ onContinue }: { onContinue: () => void }) {
  return (
    <section className="grid min-h-dvh place-items-center p-6">
      <div>
        <h1 className="font-serif text-3xl">Round done</h1>
        <p className="mt-3 text-base">You finished 15 cards in this round.</p>
        <button
          type="button"
          className="mt-6 min-h-12 bg-ink px-4 text-card"
          onClick={onContinue}
        >
          Keep going
        </button>
      </div>
    </section>
  );
}

function Done({ title }: { title: string }) {
  return (
    <section className="grid min-h-dvh place-items-center p-6">
      <div>
        <h1 className="font-serif text-3xl">Done for today</h1>
        <p className="mt-3 max-w-sm text-base">
          You finished the cards in {title}. The next ones come back on the schedule.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block min-h-12 bg-ink px-4 py-3 text-card"
        >
          Back to decks
        </Link>
      </div>
    </section>
  );
}
