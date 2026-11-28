import {
  cardsInDeck,
  cardStatesForDeck,
  collectionCounts,
  deckForOwner,
} from "@flashdeck/db";
import type { AppDatabase } from "@flashdeck/db";

import { countQueue } from "@/server/load-study";

export type CollectionCard = { id: string; front: string; back: string };

export type CollectionView = {
  id: string;
  title: string;
  cards: CollectionCard[];
  count: number;
  due: number;
  studyable: boolean;
};

type Scope = {
  userId: string | null;
  deviceId: string;
  ownerKey: string;
  now: number;
};

/** Cards, card count, and due count for a collection this owner can open. */
export async function readCollection(
  db: AppDatabase,
  deckId: string,
  scope: Scope,
): Promise<CollectionView | null> {
  const deck = await deckForOwner(db, deckId, scope);
  if (!deck) return null;
  const counts = await collectionCounts(db, deckId, scope.ownerKey, scope.now);
  const cards = await cardsInDeck(db, deckId);
  const states = await cardStatesForDeck(db, scope.ownerKey, deckId);
  const queued = countQueue(cards, states, scope.now).queued;
  return {
    id: deck.id,
    title: deck.title,
    count: counts.cards,
    due: counts.due,
    studyable: queued > 0,
    cards: cards.map((card) => ({
      id: card.id,
      front: card.term,
      back: card.definition,
    })),
  };
}
