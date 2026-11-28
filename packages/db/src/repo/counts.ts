import { sql, type SQL } from "drizzle-orm";

import { many, type AppDatabase } from "../open";
import { asNumber } from "./numbers";

export type CollectionSummary = {
  id: string;
  title: string;
  cards: number;
  due: number;
};

type Owner = { userId: string | null; deviceId: string };

/** Card total, and reviews whose due time has arrived, for one deck. */
export async function collectionCounts(
  db: AppDatabase,
  deckId: string,
  ownerKey: string,
  now: number,
): Promise<{ cards: number; due: number }> {
  const rows = await many<Record<string, unknown>>(
    db,
    sql`select ${countColumns(sql`${deckId}`, ownerKey, now)}`,
  );
  return mapCounts(rows[0]);
}

/** Decks the owner can open, with card and due counts, newest first. */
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
      inner join card_states s on s.card_id = c.id and s.owner_key = ${ownerKey}
      where c.deck_id = ${deckRef} and s.due <= ${now}) as due_count`;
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
  due: number;
} {
  return {
    cards: asNumber(row?.card_count) ?? 0,
    due: asNumber(row?.due_count) ?? 0,
  };
}
