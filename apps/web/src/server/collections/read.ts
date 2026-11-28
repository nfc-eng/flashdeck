import { cardsInDeck, collectionCounts, deckForOwner } from "@flashdeck/db";
import type { AppDatabase } from "@flashdeck/db";

export type CollectionCard = { id: string; front: string; back: string };

export type CollectionView = {
  id: string;
  title: string;
  cards: CollectionCard[];
  count: number;
  ready: number;
  studyable: boolean;
};

type Scope = {
  userId: string | null;
  deviceId: string;
  ownerKey: string;
  now: number;
};

/** Cards, card count, and how many are ready to study. */
export async function readCollection(
  db: AppDatabase,
  deckId: string,
  scope: Scope,
): Promise<CollectionView | null> {
  const deck = await deckForOwner(db, deckId, scope);
  if (!deck) return null;
  const counts = await collectionCounts(db, deckId, scope.ownerKey, scope.now);
  const cards = await cardsInDeck(db, deckId);
  return {
    id: deck.id,
    title: deck.title,
    count: counts.cards,
    ready: counts.ready,
    studyable: counts.ready > 0,
    cards: cards.map((card) => ({
      id: card.id,
      front: card.term,
      back: card.definition,
    })),
  };
}
