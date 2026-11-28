import { sql, type SQL } from "drizzle-orm";

import { newId } from "../ids";
import { many, run, type AppDatabase } from "../open";

export type DeckRow = {
  id: string;
  title: string;
  visibility: string;
  owner_user_id: string | null;
  owner_device_id: string | null;
  prompts_enabled: number;
  updated_at: number;
};

export type CardRow = {
  id: string;
  deck_id: string;
  card_type: string;
  term: string;
  definition: string;
  snippet: string | null;
  language: string | null;
  position: number;
  flagged: number;
};

export async function listDecks(
  db: AppDatabase,
  owner: { userId: string | null; deviceId: string },
): Promise<DeckRow[]> {
  if (owner.userId) {
    return many<DeckRow>(
      db,
      sql`select id, title, visibility, owner_user_id, owner_device_id, prompts_enabled, updated_at from decks where owner_user_id = ${owner.userId} order by updated_at desc`,
    );
  }
  return many<DeckRow>(
    db,
    sql`select id, title, visibility, owner_user_id, owner_device_id, prompts_enabled, updated_at from decks where owner_device_id = ${owner.deviceId} order by updated_at desc`,
  );
}

export async function insertDeck(
  db: AppDatabase,
  input: {
    title: string;
    userId: string | null;
    deviceId: string;
  },
): Promise<string> {
  const id = newId();
  const now = Date.now();
  await run(
    db,
    sql`insert into decks (id, owner_user_id, owner_device_id, title, visibility, prompts_enabled, created_at, updated_at) values (${id}, ${input.userId}, ${input.deviceId}, ${input.title}, 'unlisted', 1, ${now}, ${now})`,
  );
  return id;
}

export async function touchDeck(db: AppDatabase, deckId: string): Promise<void> {
  await run(db, sql`update decks set updated_at = ${Date.now()} where id = ${deckId}`);
}

export async function deckForOwner(
  db: AppDatabase,
  deckId: string,
  owner: { userId: string | null; deviceId: string },
): Promise<DeckRow | null> {
  const where = owner.userId
    ? sql`id = ${deckId} and owner_user_id = ${owner.userId}`
    : sql`id = ${deckId} and owner_device_id = ${owner.deviceId}`;
  return getDeckWhere(db, where);
}

export async function getDeck(db: AppDatabase, id: string): Promise<DeckRow | null> {
  const rows = await many<DeckRow>(
    db,
    sql`select id, title, visibility, owner_user_id, owner_device_id, prompts_enabled, updated_at from decks where id = ${id}`,
  );
  return rows[0] ?? null;
}

export async function insertCard(
  db: AppDatabase,
  input: {
    deckId: string;
    cardType: string;
    term: string;
    definition: string;
    snippet: string | null;
    language: string | null;
    position: number;
    flagged: number;
  },
): Promise<string> {
  const id = newId();
  const now = Date.now();
  await run(
    db,
    sql`insert into cards (id, deck_id, card_type, term, definition, snippet, language, position, flagged, created_at, updated_at) values (${id}, ${input.deckId}, ${input.cardType}, ${input.term}, ${input.definition}, ${input.snippet}, ${input.language}, ${input.position}, ${input.flagged}, ${now}, ${now})`,
  );
  return id;
}

async function getDeckWhere(db: AppDatabase, where: SQL): Promise<DeckRow | null> {
  const rows = await many<DeckRow>(
    db,
    sql`select id, title, visibility, owner_user_id, owner_device_id, prompts_enabled, updated_at from decks where ${where}`,
  );
  return rows[0] ?? null;
}

export async function cardsInDeck(db: AppDatabase, deckId: string): Promise<CardRow[]> {
  return many<CardRow>(
    db,
    sql`select id, deck_id, card_type, term, definition, snippet, language, position, flagged from cards where deck_id = ${deckId} order by position`,
  );
}
