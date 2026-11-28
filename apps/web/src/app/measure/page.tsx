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
  return (
    <main className="mx-auto grid max-w-xl gap-8 p-4">
      <Link
        href="/"
        data-tap
        className="inline-flex min-h-12 items-center text-base font-semibold text-accent underline underline-offset-4 decoration-2"
      >
        Collections
      </Link>
      <section>
        <h1 className="mb-3 font-display text-2xl font-semibold tracking-tight">
          My stats
        </h1>
        <RatesTable holdout={mine.holdout} variant={mine.variant} kinds={mine.kinds} />
      </section>
      {all ? (
        <section>
          <h2 className="mb-3 font-display text-2xl font-semibold tracking-tight">
            All learners
          </h2>
          <RatesTable holdout={all.holdout} variant={all.variant} kinds={all.kinds} />
        </section>
      ) : (
        <p className="text-base text-muted">
          The all-learner table is limited to admins.
        </p>
      )}
    </main>
  );
}
