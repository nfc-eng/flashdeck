import Link from "next/link";

import { SeedButton } from "./seed-button";

export type HomeDeck = { id: string; title: string; due: number };

export function HomeView({ decks }: { decks: HomeDeck[] }) {
  return (
    <main className="mx-auto grid max-w-xl p-4">
      <p className="border-b-4 border-ink py-4 font-display text-lg font-bold tracking-tight">
        Flashdeck
      </p>
      {decks.length === 0 ? <EmptyHome /> : <Library decks={decks} />}
    </main>
  );
}

function EmptyHome() {
  return (
    <div className="grid gap-6 py-4">
      <div className="grid gap-3">
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          No decks yet
        </h1>
        <p className="text-pretty text-base">
          Your first one takes about a minute. Paste a list and Flashdeck splits it into
          cards.
        </p>
      </div>
      <div className="grid gap-3">
        <Link href="/new" className={primary}>
          New deck
        </Link>
        <SeedButton />
      </div>
    </div>
  );
}

function Library({ decks }: { decks: HomeDeck[] }) {
  const due = decks.reduce((sum, deck) => sum + deck.due, 0);
  return (
    <div className="grid gap-6 py-4">
      <DueHeading decks={decks} due={due} />
      <Primary decks={decks} due={due} />
      <DeckList decks={decks} />
      <Secondary due={due} />
    </div>
  );
}

function DueHeading({ decks, due }: { decks: HomeDeck[]; due: number }) {
  const label = dueLabel(due);
  const where =
    decks.length === 1 ? `in ${decks[0]?.title ?? ""}` : `across ${decks.length} decks`;
  return (
    <div className="grid gap-2">
      <h1>
        <span className="count text-display font-display font-bold tracking-tight text-accent tabular-nums">
          {due}
        </span>{" "}
        <span className="text-xl font-semibold">{label}</span>
      </h1>
      <p className="text-base text-muted">
        {due === 0 ? "Cards come back on their schedule." : where}
      </p>
    </div>
  );
}

function Primary({ decks, due }: { decks: HomeDeck[]; due: number }) {
  if (due === 0) {
    return (
      <Link href="/new" className={primary}>
        New deck
      </Link>
    );
  }
  const deck = fullest(decks);
  const noun = deck.due === 1 ? "card" : "cards";
  return (
    <Link href={`/study/${deck.id}`} className={primary}>
      Review {deck.due} {noun} in {deck.title}
    </Link>
  );
}

function DeckList({ decks }: { decks: HomeDeck[] }) {
  return (
    <section className="grid">
      <h2 className="pb-2 text-sm font-semibold text-muted">Your decks</h2>
      <ul>
        {decks.map((deck, index) => (
          <li
            key={deck.id}
            className={index === decks.length - 1 ? "border-b-2 border-ink" : ""}
          >
            <Link
              href={`/study/${deck.id}`}
              title={deck.title}
              className="flex min-h-16 items-center justify-between gap-4 border-t-2 border-ink"
            >
              <span className="truncate text-lg font-semibold">{deck.title}</span>
              <span className="text-base tabular-nums text-muted">
                {deck.due === 0 ? "None due" : `${deck.due} due`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Secondary({ due }: { due: number }) {
  return (
    <div className="grid gap-3">
      {due === 0 ? null : (
        <Link href="/new" className={secondary}>
          New deck
        </Link>
      )}
      <Link href="/measure" className="inline-flex min-h-12 items-center text-base">
        Recall rates
      </Link>
    </div>
  );
}

function fullest(decks: HomeDeck[]): HomeDeck {
  return decks.reduce((best, deck) => (deck.due > best.due ? deck : best));
}

function dueLabel(due: number): string {
  if (due === 0) return "Nothing due";
  return due === 1 ? "card due" : "cards due";
}

const primary =
  "inline-flex min-h-14 items-center bg-ink px-4 text-base font-semibold text-card";

const secondary =
  "inline-flex min-h-14 items-center border-2 border-ink bg-card px-4 text-base font-semibold";
