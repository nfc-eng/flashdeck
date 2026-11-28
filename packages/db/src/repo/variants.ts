import { sql } from "drizzle-orm";

import { newId } from "../ids";
import { many, run, type AppDatabase } from "../open";

export type VariantRow = {
  id: string;
  card_id: string;
  kind: string;
  payload: string;
};

export async function insertVariant(
  db: AppDatabase,
  input: {
    cardId: string;
    kind: string;
    payload: string;
  },
): Promise<string> {
  const id = newId();
  await run(
    db,
    sql`insert into card_variants (id, card_id, kind, payload, created_at) values (${id}, ${input.cardId}, ${input.kind}, ${input.payload}, ${Date.now()})`,
  );
  return id;
}

export async function variantsForDeck(
  db: AppDatabase,
  deckId: string,
): Promise<VariantRow[]> {
  return many<VariantRow>(
    db,
    sql`select v.id, v.card_id, v.kind, v.payload from card_variants v join cards c on c.id = v.card_id where c.deck_id = ${deckId}`,
  );
}
