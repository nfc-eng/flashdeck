import { previewImport, type ImportIssue } from "@flashdeck/cards";
import { deckForOwner, ensureShare, insertDeck, touchDeck } from "@flashdeck/db";
import type { AppDatabase } from "@flashdeck/db";

import { appendCards } from "../save-deck";

type Owner = { userId: string | null; deviceId: string };
type Face = { front: string; back: string };

export type ImportResult = { added: number } | { issues: ImportIssue[] };

/** Create a deck with a name and no cards. A collection is a deck. */
export async function createCollection(
  db: AppDatabase,
  who: Owner,
  title: string,
): Promise<{ id: string; code: string }> {
  const id = await insertDeck(db, {
    title,
    userId: who.userId,
    deviceId: who.deviceId,
  });
  const code = await ensureShare(db, id);
  return { id, code };
}

/** Add one card. Returns null when this owner does not have the collection. */
export async function addCollectionCard(
  db: AppDatabase,
  who: Owner,
  deckId: string,
  card: Face,
): Promise<{ id: string } | null> {
  if (!(await deckForOwner(db, deckId, who))) return null;
  const ids = await appendCards(db, deckId, [
    { term: card.front, definition: card.back },
  ]);
  const id = ids[0];
  if (!id) return null;
  await touchDeck(db, deckId);
  return { id };
}

/** Save every parsed card, or return row errors and write nothing. */
export async function importCollectionCards(
  db: AppDatabase,
  who: Owner,
  deckId: string,
  text: string,
): Promise<ImportResult | null> {
  if (!(await deckForOwner(db, deckId, who))) return null;
  const preview = previewImport(text);
  if (preview.issues.length > 0) return { issues: preview.issues };
  if (preview.cards.length === 0) {
    return { issues: [{ row: 1, message: "Paste at least one card." }] };
  }
  await appendCards(
    db,
    deckId,
    preview.cards.map((card) => ({ term: card.front, definition: card.back })),
  );
  await touchDeck(db, deckId);
  return { added: preview.cards.length };
}
