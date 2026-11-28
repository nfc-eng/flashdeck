import Link from "next/link";

import type { CollectionView } from "@/server/collections/read";

const ink =
  "inline-flex min-h-14 items-center bg-ink px-4 text-start text-base font-semibold text-card";
const frame =
  "inline-flex min-h-14 items-center border-2 border-ink bg-card px-4 text-start text-base font-semibold";
const accent =
  "inline-flex min-h-12 items-center text-base font-semibold text-accent underline underline-offset-4 decoration-2";

export function CollectionScreen({ view }: { view: CollectionView }) {
  const hasCards = view.cards.length > 0;
  return (
    <main className="mx-auto grid max-w-xl gap-6 p-4 pb-28">
      <header className="grid gap-2">
        <Link href="/" data-tap className={accent}>
          Collections
        </Link>
        <h1 className="text-balance font-display text-2xl font-semibold tracking-tight">
          {view.title}
        </h1>
        {view.due > 0 ? (
          <p>
            <span className="count text-display font-display font-bold tracking-tight text-accent tabular-nums">
              {view.due}
            </span>{" "}
            <span className="text-xl font-semibold">
              {view.due === 1 ? "card due" : "cards due"}
            </span>
          </p>
        ) : null}
        <p className="text-base text-muted" data-testid="collection-counts">
          {cardCount(view.count)}, {view.due} due
        </p>
      </header>
      {hasCards ? (
        <Link href={`/study/${view.id}`} data-tap data-testid="study" className={ink}>
          Study
        </Link>
      ) : (
        <p className="text-base text-muted">No cards yet.</p>
      )}
      <CardList cards={view.cards} />
      <div className="grid gap-3">
        <Link
          href={`/c/${view.id}/add`}
          data-tap
          data-testid="add-card"
          className={hasCards ? frame : ink}
        >
          Add a card
        </Link>
        <Link
          href={`/c/${view.id}/import`}
          data-tap
          data-testid="import"
          className={frame}
        >
          Import
        </Link>
      </div>
    </main>
  );
}

function CardList({ cards }: { cards: CollectionView["cards"] }) {
  if (cards.length === 0) return null;
  return (
    <ul data-testid="card-list">
      {cards.map((card) => (
        <li key={card.id} className="border-t-2 border-ink py-3">
          <p className="line-clamp-2 font-semibold">{card.front}</p>
          <p className="line-clamp-2 text-base text-muted">{card.back}</p>
        </li>
      ))}
    </ul>
  );
}

function cardCount(count: number): string {
  return count === 1 ? "1 card" : `${count} cards`;
}
