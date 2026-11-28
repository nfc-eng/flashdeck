import Link from "next/link";

import type { CollectionSummary } from "@flashdeck/db";

import { studyLine } from "./collection-screen";
import { SampleButton } from "./sample-button";

const row =
  "flex min-h-12 items-center justify-between gap-3 border border-ink bg-card px-3 py-3 text-base";
const action =
  "flex min-h-12 items-center justify-center bg-ink px-4 text-base text-card";

const SAMPLE = "JavaScript gotchas";

export function HomeScreen({ collections }: { collections: CollectionSummary[] }) {
  const mine = collections.filter((item) => item.title !== SAMPLE);
  const samples = collections.filter((item) => item.title === SAMPLE);
  return (
    <main className="mx-auto grid max-w-xl gap-6 p-4 pb-24">
      <header>
        <h1 className="font-serif text-4xl">Flashdeck</h1>
        <p className="mt-2 text-base text-muted">
          Make a collection, share the link, review it later.
        </p>
      </header>
      <section className="grid gap-3" data-testid="your-collections">
        <CollectionList collections={mine} />
        <Link href="/new" data-tap className={action}>
          New collection
        </Link>
      </section>
      <SampleSection collections={samples} />
      <Link
        href="/measure"
        className="flex min-h-12 items-center justify-center text-base"
      >
        Recall rates
      </Link>
    </main>
  );
}

function CollectionList({ collections }: { collections: CollectionSummary[] }) {
  if (collections.length === 0) return <p>No collections yet.</p>;
  return <DeckList collections={collections} />;
}

function SampleSection({ collections }: { collections: CollectionSummary[] }) {
  return (
    <section className="grid gap-3" data-testid="sample-decks">
      <h2 className="font-serif text-2xl">Try a sample</h2>
      {collections.length === 0 ? (
        <SampleButton />
      ) : (
        <DeckList collections={collections} />
      )}
    </section>
  );
}

function DeckList({ collections }: { collections: CollectionSummary[] }) {
  return (
    <ul className="grid gap-3">
      {collections.map((collection) => (
        <li key={collection.id}>
          <Link href={`/c/${collection.id}`} data-tap className={row}>
            <span className="min-w-0">{collection.title}</span>
            <span className="shrink-0 text-muted">{studyLine(collection.ready)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
