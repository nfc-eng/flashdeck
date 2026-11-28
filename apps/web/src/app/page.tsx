import Link from "next/link";

import { listCollections } from "@flashdeck/db";
import { fullest, type CollectionSummary } from "@/features/collections";

import { database } from "@/server/db";
import { owner, ownerKey } from "@/server/owner";

import { SeedButton } from "./seed-button";

const ink =
  "inline-flex min-h-14 items-center bg-ink px-4 text-start text-base font-semibold text-card";
const frame =
  "inline-flex min-h-14 items-center border-2 border-ink bg-card px-4 text-start text-base font-semibold";

export default async function HomePage() {
  const who = await owner();
  const collections = await listCollections(
    await database(),
    who,
    ownerKey(who),
    Date.now(),
  );
  return (
    <main className="mx-auto grid max-w-xl p-4">
      <HomeHeader />
      {collections.length === 0 ? <EmptyHome /> : <Library collections={collections} />}
    </main>
  );
}

function HomeHeader() {
  return (
    <header className="flex items-center justify-between border-b-4 border-ink">
      <p className="py-4 font-display text-lg font-bold tracking-tight">Flashdeck</p>
      <Link href="/measure" data-tap className={accent}>
        Stats
      </Link>
    </header>
  );
}

function EmptyHome() {
  return (
    <div className="grid gap-6 py-4">
      <div className="grid gap-3">
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          No collections yet
        </h1>
        <p className="text-pretty text-base">
          A collection is a set of cards you study together. Name it, then add cards or
          import them.
        </p>
      </div>
      <div className="grid gap-3">
        <Link href="/new" data-tap className={ink}>
          New collection
        </Link>
        <SeedButton />
      </div>
    </div>
  );
}

function Library({ collections }: { collections: CollectionSummary[] }) {
  const lead = fullest(collections);
  const due = lead?.due ?? 0;
  return (
    <div className="grid gap-6 py-4">
      <DueBlock collections={collections} due={due} title={lead?.title ?? ""} />
      <Primary lead={lead} due={due} />
      <CollectionList collections={collections} />
      {due === 0 ? null : (
        <Link href="/new" data-tap className={frame}>
          New collection
        </Link>
      )}
    </div>
  );
}

function DueBlock(props: {
  collections: CollectionSummary[];
  due: number;
  title: string;
}) {
  if (props.due === 0) {
    return (
      <div className="grid gap-2">
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          Nothing due
        </h1>
        <p className="text-base text-muted">Cards come back on their schedule.</p>
      </div>
    );
  }
  const label = props.due === 1 ? "card due" : "cards due";
  return (
    <div className="grid gap-2">
      <h1>
        <span className="count text-display font-display font-bold tracking-tight text-accent tabular-nums">
          {props.due}
        </span>{" "}
        <span className="text-xl font-semibold">{label}</span>
      </h1>
      {props.collections.length > 1 ? (
        <p className="text-base text-muted">in {props.title}</p>
      ) : null}
    </div>
  );
}

function Primary({ lead, due }: { lead: CollectionSummary | null; due: number }) {
  if (!lead || due === 0) {
    return (
      <Link href="/new" data-tap className={ink}>
        New collection
      </Link>
    );
  }
  const noun = due === 1 ? "card" : "cards";
  return (
    <Link href={`/study/${lead.id}`} data-tap data-testid="review" className={ink}>
      Review {due} {noun}
    </Link>
  );
}

function CollectionList({ collections }: { collections: CollectionSummary[] }) {
  return (
    <section className="grid">
      <h2 className="pb-2 text-sm font-semibold text-muted">Your collections</h2>
      <ul>
        {collections.map((collection, index) => (
          <li
            key={collection.id}
            className={index === collections.length - 1 ? "border-b-2 border-ink" : ""}
          >
            <Link
              href={`/c/${collection.id}`}
              title={collection.title}
              data-tap
              className="flex min-h-16 items-center justify-between gap-4 border-t-2 border-ink"
            >
              <span className="grid min-w-0">
                <span className="truncate text-lg font-semibold">
                  {collection.title}
                </span>
                <span className="text-base text-muted tabular-nums">
                  {collection.cards === 1 ? "1 card" : `${collection.cards} cards`}
                </span>
              </span>
              <span className="text-base tabular-nums">
                {collection.due === 0 ? (
                  <span className="text-muted">None</span>
                ) : (
                  <span className="text-accent">{collection.due} due</span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const accent =
  "inline-flex min-h-12 min-w-12 items-center justify-end text-base font-semibold text-accent underline underline-offset-4 decoration-2";
