import { sql } from "drizzle-orm";

import { many, type AppDatabase } from "../open";

const CAPACITY = 120_000;
const COST = 1_000;
const REFILL_PER_MS = 2;

/** Spend one rating from the shared bucket. A client can rate 120 times a minute. */
export async function takeReviewToken(
  db: AppDatabase,
  key: string,
  now: number,
): Promise<boolean> {
  const rows = await many<{ granted: number | string }>(db, spend(key, now));
  return Number(rows[0]?.granted) === 1;
}

/** One bucket per deck and device, so instances share the same count. */
export function reviewBucketKey(deckId: string, deviceId: string): string {
  return `review:${deckId}:${deviceId}`;
}

function spend(key: string, now: number) {
  const capped = refill(now);
  return sql`insert into rate_buckets (bucket_key, tokens, updated_at, granted)
    values (${key}, ${CAPACITY - COST}, ${now}, 1)
    on conflict (bucket_key) do update set
      tokens = case when (${capped}) >= ${COST} then (${capped}) - ${COST} else (${capped}) end,
      updated_at = ${now},
      granted = case when (${capped}) >= ${COST} then 1 else 0 end
    returning granted`;
}

function refill(now: number) {
  const elapsed = sql`case when ${now} > rate_buckets.updated_at then ${now} - rate_buckets.updated_at else 0 end`;
  const grown = sql`rate_buckets.tokens + (${elapsed}) * ${REFILL_PER_MS}`;
  return sql`case when (${grown}) < ${CAPACITY} then (${grown}) else ${CAPACITY} end`;
}
