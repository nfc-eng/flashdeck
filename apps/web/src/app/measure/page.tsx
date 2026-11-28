import { gradesForDevice } from "@flashdeck/db";

import { RatesTable, summarize } from "@/features/measure";
import { database } from "@/server/db";
import { owner } from "@/server/owner";

export default async function MeasurePage() {
  const who = await owner();
  const rows = await gradesForDevice(await database(), who.deviceId);
  const summary = summarize(rows);
  return (
    <main className="mx-auto max-w-xl p-4">
      <RatesTable
        holdout={summary.holdout}
        variant={summary.variant}
        kinds={summary.kinds}
      />
      <p className="mt-4 text-base text-muted">
        Counts come from reviews stored for this browser.
      </p>
    </main>
  );
}
