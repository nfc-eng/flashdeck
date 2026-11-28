import Link from "next/link";

import type { CollectionSummary } from "@flashdeck/db";

import { SampleButton } from "./sample-button";

export type HomeCollection = CollectionSummary & { queued: number };

const ink =
  "inline-flex min-h-14 items-center bg-ink px-4 text-start text-base font-semibold text-card";
const frame =
  "inline-flex min-h-14 items-center border-2 border-ink px-4 text-start text-base font-semibold";

const SAMPLE = "JavaScript gotchas";

export function HomeScreen({ collections }: { collections: HomeCollection[] }) {
  const mine = collections.filter((item) => item.title !== SAMPLE);
  const samples = collections.filter((item) => item.title === SAMPLE);
  const queued = collections.reduce((sum, item) => sum + item.queued, 0);
  const lead = fullest(collections);
  return (
    <main className="mx-auto grid max-w-xl gap-6 p-4 pb-24">
      <header className="flex items-center justify-between border-b-4 border-ink">
        <h1 className="py-4 font-display text-lg font-bold tracking-tight">
          Flashdeck
        </h1>
        <Link
          href="/measure"
          className="inline-flex min-h-12 items-center text-base font-semibold text-accent underline underline-offset-4 decoration-2"
        >
          Recall rates
        </Link>
      </header>
      <Lead queued={queued} caughtUp={collections.length > 0 && queued === 0} />
      {queued > 0 && lead ? (
        <Link
          href={`/study/${lead.id}`}
          data-tap
          data-testid="home-study"
          className={ink}
        >
          Study
        </Link>
      ) : (
        <Link href="/new" data-tap className={ink}>
          New collection
        </Link>
      )}
      <section className="grid gap-3" data-testid="your-collections">
        <CollectionList collections={mine} />
        {queued > 0 ? (
          <Link href="/new" data-tap className={frame}>
            New collection
          </Link>
        ) : null}
      </section>
      <SampleSection collections={samples} />
    </main>
  );
}

function Lead({ queued, caughtUp }: { queued: number; caughtUp: boolean }) {
  if (queued > 0) {
    const label = queued === 1 ? "1 to study" : `${queued} to study`;
    return (
      <h2 className="font-display text-2xl font-semibold tracking-tight text-accent">
        {label}
      </h2>
    );
  }
  if (!caughtUp) return null;
  return (
    <div className="grid gap-2">
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        Nothing due
      </h2>
      <p className="text-base text-muted">Cards come back on their schedule.</p>
    </div>
  );
}

function CollectionList({ collections }: { collections: HomeCollection[] }) {
  if (collections.length === 0) return <p>No collections yet.</p>;
  return <DeckList collections={collections} />;
}

function SampleSection({ collections }: { collections: HomeCollection[] }) {
  return (
    <section className="grid gap-3" data-testid="sample-decks">
      <h2 className="font-display text-2xl font-semibold">Try a sample</h2>
      {collections.length === 0 ? (
        <SampleButton />
      ) : (
        <DeckList collections={collections} />
      )}
    </section>
  );
}

function DeckList({ collections }: { collections: HomeCollection[] }) {
  return (
    <ul>
      {collections.map((collection) => (
        <li key={collection.id} className="border-t-2 border-ink">
          <Link
            href={`/c/${collection.id}`}
            data-tap
            className="flex min-h-16 items-center justify-between gap-4 py-3"
          >
            <span className="grid min-w-0">
              <p className="text-lg font-semibold">{collection.title}</p>
              <p className="text-base font-normal text-muted">
                {collection.cards === 1 ? "1 card" : `${collection.cards} cards`}
              </p>
            </span>
            <p className="shrink-0 text-base font-normal">
              {collection.queued > 0
                ? `${collection.queued} to study`
                : "Done for today"}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function fullest(collections: HomeCollection[]): HomeCollection | null {
  return collections.reduce<HomeCollection | null>((best, item) => {
    if (item.queued === 0) return best;
    if (!best || item.queued > best.queued) return item;
    return best;
  }, null);
}
