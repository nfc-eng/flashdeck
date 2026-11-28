import { sql, type SQL } from "drizzle-orm";

import { many, type AppDatabase } from "../open";
import { asNumber } from "./numbers";

export type CollectionSummary = {
  id: string;
  title: string;
  cards: number;
  ready: number;
};

type Owner = { userId: string | null; deviceId: string };

/** Card total, and how many of those cards can be studied now. */
export async function collectionCounts(
  db: AppDatabase,
  deckId: string,
  ownerKey: string,
  now: number,
): Promise<{ cards: number; ready: number }> {
  const rows = await many<Record<string, unknown>>(
    db,
    sql`select ${countColumns(sql`${deckId}`, ownerKey, now)}`,
  );
  return mapCounts(rows[0]);
}

/** Decks the owner can open, with card and ready counts, newest first. */
export async function listCollections(
  db: AppDatabase,
  owner: Owner,
  ownerKey: string,
  now: number,
): Promise<CollectionSummary[]> {
  const where = owner.userId
    ? sql`d.owner_user_id = ${owner.userId}`
    : sql`d.owner_device_id = ${owner.deviceId}`;
  const rows = await many<Record<string, unknown>>(
    db,
    sql`select d.id, d.title, ${countColumns(sql`d.id`, ownerKey, now)}
      from decks d where ${where} order by d.updated_at desc`,
  );
  return rows.map((row) => mapSummary(row));
}

function countColumns(deckRef: SQL, ownerKey: string, now: number): SQL {
  return sql`(select count(*) from cards c where c.deck_id = ${deckRef}) as card_count,
    (select count(*) from cards c
      where c.deck_id = ${deckRef}
      and not exists (
        select 1 from card_states s
        where s.card_id = c.id and s.owner_key = ${ownerKey} and s.due > ${now}
      )) as ready_count`;
}

function mapSummary(row: Record<string, unknown>): CollectionSummary {
  return {
    id: String(row.id),
    title: String(row.title),
    ...mapCounts(row),
  };
}

function mapCounts(row: Record<string, unknown> | undefined): {
  cards: number;
  ready: number;
} {
  return {
    cards: asNumber(row?.card_count) ?? 0,
    ready: asNumber(row?.ready_count) ?? 0,
  };
}

/** Home row. Nothing ready says you are done for today. */
export function studyLine(ready: number): string {
  if (ready === 0) return "Done for today";
  return `${ready} to study`;
}

/** Collection header. Zero ready keeps "done" lowercase. */
export function collectionLine(cards: number, ready: number): string {
  const total = cards === 1 ? "1 card" : `${cards} cards`;
  if (ready === 0) return `${total}, done for today`;
  return `${total}, ${ready} to study`;
}
