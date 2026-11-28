import Link from "next/link";

import { listDecks } from "@flashdeck/db";

import { database } from "@/server/db";
import { owner } from "@/server/owner";
import { SeedButton } from "./seed-button";

export default async function HomePage() {
  const who = await owner();
  const decks = await listDecks(await database(), who);
  return (
    <main className="mx-auto grid max-w-xl gap-6 p-4 pb-24">
      <header>
        <h1 className="font-serif text-4xl">Flashdeck</h1>
        <p className="mt-2 text-base text-muted">
          Make a deck, share the link, review it later.
        </p>
      </header>
      {decks.length === 0 ? (
        <p>No decks yet. The first one takes about a minute.</p>
      ) : (
        <ul className="grid gap-3">
          {decks.map((deck) => (
            <li key={deck.id}>
              <Link
                className="block min-h-12 border border-ink bg-card px-3 py-3 text-base"
                href={`/study/${deck.id}`}
              >
                {deck.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="grid gap-3">
        <Link
          href="/new"
          className="min-h-12 bg-ink px-4 py-3 text-center text-base text-card"
        >
          New deck
        </Link>
        <SeedButton />
        <Link href="/measure" className="min-h-12 px-4 py-3 text-center text-base">
          Recall rates
        </Link>
      </div>
    </main>
  );
}
