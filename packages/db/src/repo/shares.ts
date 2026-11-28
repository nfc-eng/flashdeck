import { sql } from "drizzle-orm";

import { newId, shortCode } from "../ids";
import { many, run, type AppDatabase } from "../open";

export type ShareRow = {
  id: string;
  deck_id: string;
  code: string;
  revoked_at: number | null;
  title: string;
};

export async function ensureShare(db: AppDatabase, deckId: string): Promise<string> {
  const existing = await many<{ code: string }>(
    db,
    sql`select code from share_links where deck_id = ${deckId} and revoked_at is null limit 1`,
  );
  const found = existing[0]?.code;
  if (found) return found;
  const code = shortCode();
  await run(
    db,
    sql`insert into share_links (id, deck_id, code, created_at, revoked_at, open_count) values (${newId()}, ${deckId}, ${code}, ${Date.now()}, null, 0)`,
  );
  await run(
    db,
    sql`update decks set visibility = 'unlisted', updated_at = ${Date.now()} where id = ${deckId}`,
  );
  return code;
}

export async function shareByCode(
  db: AppDatabase,
  code: string,
): Promise<ShareRow | null> {
  const rows = await many<ShareRow>(
    db,
    sql`select s.id, s.deck_id, s.code, s.revoked_at, d.title from share_links s join decks d on d.id = s.deck_id where s.code = ${code}`,
  );
  return rows[0] ?? null;
}

export async function revokeShare(db: AppDatabase, code: string): Promise<void> {
  await run(
    db,
    sql`update share_links set revoked_at = ${Date.now()} where code = ${code}`,
  );
}

export async function countOpen(db: AppDatabase, code: string): Promise<void> {
  await run(
    db,
    sql`update share_links set open_count = open_count + 1 where code = ${code}`,
  );
}
