import Link from "next/link";

import type { CollectionView } from "@/server/collections/read";

const primary =
  "flex min-h-12 items-center justify-center bg-ink px-4 text-base text-card";
const secondary =
  "flex min-h-12 items-center justify-center border border-ink px-4 text-base";

export function CollectionScreen({ view }: { view: CollectionView }) {
  const hasCards = view.cards.length > 0;
  const canStudy = hasCards && view.studyable;
  return (
    <main className="mx-auto grid max-w-xl gap-6 p-4 pb-28">
      <header className="grid gap-2">
        <Link href="/" data-tap className="flex min-h-12 items-center text-base">
          Collections
        </Link>
        <h1 className="font-serif text-4xl">{view.title}</h1>
        <p className="text-base text-muted" data-testid="collection-counts">
          {collectionLine(view.count, view.ready)}
        </p>
      </header>
      {canStudy ? (
        <Link
          href={`/study/${view.id}`}
          data-tap
          data-testid="study"
          className={primary}
        >
          Study
        </Link>
      ) : null}
      {hasCards ? null : <p>No cards yet.</p>}
      <CardList cards={view.cards} />
      <div className="grid gap-3">
        <Link
          href={`/c/${view.id}/add`}
          data-tap
          data-testid="add-card"
          className={hasCards ? secondary : primary}
        >
          Add a card
        </Link>
        <Link
          href={`/c/${view.id}/import`}
          data-tap
          data-testid="import"
          className={secondary}
        >
          Import
        </Link>
      </div>
    </main>
  );
}

/** Ready cards on a home row. Nothing queued says you are done. */
export function studyLine(ready: number): string {
  if (ready === 0) return "Done for today";
  return `${ready} to study`;
}

/** Collection header. Zero ready is a clause, so "done" stays lowercase. */
export function collectionLine(cards: number, ready: number): string {
  const total = cards === 1 ? "1 card" : `${cards} cards`;
  if (ready === 0) return `${total}, done for today`;
  return `${total}, ${ready} to study`;
}

function CardList({ cards }: { cards: CollectionView["cards"] }) {
  if (cards.length === 0) return null;
  return (
    <ul className="grid gap-3" data-testid="card-list">
      {cards.map((card) => (
        <li key={card.id} className="border border-ink bg-card px-3 py-3">
          <p className="text-base">{card.front}</p>
          <p className="text-base text-muted">{card.back}</p>
        </li>
      ))}
    </ul>
  );
}
