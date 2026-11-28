import Link from "next/link";

import { gradesForAll, gradesForDevice } from "@flashdeck/db";

import { RatesTable, summarize } from "@/features/measure";
import { isAdmin } from "@/server/config";
import { database } from "@/server/db";
import { owner } from "@/server/owner";

export default async function MeasurePage(props: {
  searchParams: Promise<{ token?: string }>;
}) {
  const who = await owner();
  const query = await props.searchParams;
  const db = await database();
  const mine = summarize(await gradesForDevice(db, who.deviceId));
  const admin = isAdmin({ email: who.email, token: query.token ?? null });
  const all = admin ? summarize(await gradesForAll(db)) : null;
  const empty = mine.holdout.seen + mine.variant.seen === 0;
  return (
    <main className="mx-auto grid max-w-xl gap-6 p-4">
      <Link href="/" className="inline-flex min-h-12 items-center text-base">
        Close
      </Link>
      <h1 className="font-display text-2xl font-semibold tracking-tight">My stats</h1>
      {empty ? (
        <EmptyStats />
      ) : (
        <RatesTable holdout={mine.holdout} variant={mine.variant} kinds={mine.kinds} />
      )}
      {all ? (
        <section className="grid gap-3">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            All learners
          </h2>
          <RatesTable holdout={all.holdout} variant={all.variant} kinds={all.kinds} />
        </section>
      ) : null}
    </main>
  );
}

function EmptyStats() {
  return (
    <div className="grid gap-4">
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        No reviews yet
      </h2>
      <p className="text-pretty text-base text-muted">
        Study a deck and your recall rates show up here.
      </p>
      <Link
        href="/"
        className="inline-flex min-h-14 items-center bg-ink px-4 text-base font-semibold text-card"
      >
        Back to decks
      </Link>
    </div>
  );
}
