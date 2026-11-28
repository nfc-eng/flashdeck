import { buildQueue } from "@flashdeck/srs";
import {
  cardsInDeck,
  cardStatesForDeck,
  listDecks,
  type AppDatabase,
} from "@flashdeck/db";

export type DueCard = {
  id: string;
  deckId: string;
  isNew: boolean;
  dueAt: number | null;
};

export function sessionSize(cards: DueCard[], now: number): number {
  return buildQueue(cards, {
    now,
    reviewCap: 100,
    newCap: 20,
    reviewsDone: 0,
    newDone: 0,
    random: () => 0,
  }).length;
}

export async function decksWithDue(
  db: AppDatabase,
  owner: { userId: string | null; deviceId: string },
  key: string,
  now: number,
) {
  const decks = await listDecks(db, owner);
  const rows = [];
  for (const deck of decks) rows.push(await oneDeck(db, deck, key, now));
  return rows;
}

async function oneDeck(
  db: AppDatabase,
  deck: { id: string; title: string },
  key: string,
  now: number,
) {
  const cards = await cardsInDeck(db, deck.id);
  const states = await cardStatesForDeck(db, key, deck.id);
  const known = new Map(states.map((state) => [state.card_id, state.due]));
  return {
    id: deck.id,
    title: deck.title,
    due: sessionSize(
      cards.map((card) => ({
        id: card.id,
        deckId: deck.id,
        isNew: !known.has(card.id),
        dueAt: known.get(card.id) ?? null,
      })),
      now,
    ),
  };
}
