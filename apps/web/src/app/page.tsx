import Link from "next/link";

import { listCollections } from "@flashdeck/db";

import { database } from "@/server/db";
import { owner, ownerKey } from "@/server/owner";
import { SeedButton } from "./seed-button";

export default async function HomePage() {
  const who = await owner();
  const collections = await listCollections(
    await database(),
    who,
    ownerKey(who),
    Date.now(),
  );
  return (
    <main className="mx-auto grid max-w-xl gap-6 p-4 pb-24">
      <header>
        <h1 className="font-serif text-4xl">Flashdeck</h1>
        <p className="mt-2 text-base text-muted">
          Make a collection, share the link, review it later.
        </p>
      </header>
      {collections.length === 0 ? (
        <p>No collections yet.</p>
      ) : (
        <ul className="grid gap-3">
          {collections.map((collection) => (
            <li key={collection.id}>
              <Link
                href={`/c/${collection.id}`}
                data-tap
                className="block min-h-12 border border-ink bg-card px-3 py-3 text-base"
              >
                <span className="block">{collection.title}</span>
                <span className="block text-muted">
                  {collection.cards === 1 ? "1 card" : `${collection.cards} cards`},{" "}
                  {collection.due} due
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="grid gap-3">
        <Link
          href="/new"
          data-tap
          className="flex min-h-12 items-center justify-center bg-ink px-4 text-base text-card"
        >
          New collection
        </Link>
        <SeedButton />
        <Link
          href="/measure"
          className="flex min-h-12 items-center justify-center text-base"
        >
          Recall rates
        </Link>
      </div>
    </main>
  );
}
