import { sql } from "drizzle-orm";

import { many, run, type AppDatabase } from "../open";
import { asNumber } from "./numbers";

export type CardStateInput = {
  ownerKey: string;
  cardId: string;
  deckId: string;
  fsrsJson: string;
  fsrsState: string;
  stability: number;
  difficulty: number;
  due: number;
  reps: number;
  lapses: number;
  successes: number;
  updatedAt: number;
};

export type CardStateRow = {
  owner_key: string;
  card_id: string;
  deck_id: string;
  fsrs_json: string;
  fsrs_state: string;
  stability: number;
  difficulty: number;
  due: number;
  reps: number;
  lapses: number;
  successes: number;
  updated_at: number;
};

export async function cardState(
  db: AppDatabase,
  ownerKey: string,
  cardId: string,
): Promise<CardStateRow | null> {
  const rows = await many<Record<string, unknown>>(
    db,
    sql`select owner_key, card_id, deck_id, fsrs_json, fsrs_state, stability, difficulty, due, reps, lapses, successes, updated_at from card_states where owner_key = ${ownerKey} and card_id = ${cardId}`,
  );
  const row = rows[0];
  return row ? mapState(row) : null;
}

export async function cardStatesForDeck(
  db: AppDatabase,
  ownerKey: string,
  deckId: string,
): Promise<CardStateRow[]> {
  const rows = await many<Record<string, unknown>>(
    db,
    sql`select owner_key, card_id, deck_id, fsrs_json, fsrs_state, stability, difficulty, due, reps, lapses, successes, updated_at from card_states where owner_key = ${ownerKey} and deck_id = ${deckId}`,
  );
  return rows.map((row) => mapState(row));
}

export async function saveCardState(
  db: AppDatabase,
  input: CardStateInput,
): Promise<void> {
  await run(
    db,
    sql`insert into card_states (
      owner_key, card_id, deck_id, fsrs_json, fsrs_state, stability, difficulty, due, reps, lapses, successes, updated_at
    ) values (
      ${input.ownerKey}, ${input.cardId}, ${input.deckId}, ${input.fsrsJson}, ${input.fsrsState}, ${input.stability},
      ${input.difficulty}, ${input.due}, ${input.reps}, ${input.lapses}, ${input.successes}, ${input.updatedAt}
    ) on conflict (owner_key, card_id) do update set
      deck_id = excluded.deck_id,
      fsrs_json = excluded.fsrs_json,
      fsrs_state = excluded.fsrs_state,
      stability = excluded.stability,
      difficulty = excluded.difficulty,
      due = excluded.due,
      reps = excluded.reps,
      lapses = excluded.lapses,
      successes = excluded.successes,
      updated_at = excluded.updated_at`,
  );
}

export async function deleteCardState(
  db: AppDatabase,
  ownerKey: string,
  cardId: string,
): Promise<void> {
  await run(
    db,
    sql`delete from card_states where owner_key = ${ownerKey} and card_id = ${cardId}`,
  );
}

function mapState(row: Record<string, unknown>): CardStateRow {
  return {
    owner_key: String(row.owner_key),
    card_id: String(row.card_id),
    deck_id: String(row.deck_id),
    fsrs_json: String(row.fsrs_json),
    fsrs_state: String(row.fsrs_state),
    stability: asNumber(row.stability) ?? 0,
    difficulty: asNumber(row.difficulty) ?? 0,
    due: asNumber(row.due) ?? 0,
    reps: asNumber(row.reps) ?? 0,
    lapses: asNumber(row.lapses) ?? 0,
    successes: asNumber(row.successes) ?? 0,
    updated_at: asNumber(row.updated_at) ?? 0,
  };
}
