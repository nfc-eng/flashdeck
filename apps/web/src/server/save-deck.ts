import {
  cardsInDeck,
  insertCard,
  insertDeck,
  insertVariant,
  ensureShare,
} from "@flashdeck/db";
import type { AppDatabase, CardRow } from "@flashdeck/db";
import { buildVariants } from "@/features/variants";

import { database } from "./db";

type Face = { term: string; definition: string };

type Insert = {
  db: AppDatabase;
  deckId: string;
  card: Face;
  position: number;
  distractors: string[];
};

export async function saveDeck(input: {
  title: string;
  deviceId: string;
  userId: string | null;
  cards: Face[];
}): Promise<{ deckId: string; code: string }> {
  const db = await database();
  const deckId = await insertDeck(db, {
    title: input.title,
    deviceId: input.deviceId,
    userId: input.userId,
  });
  await appendCards(db, deckId, input.cards);
  const code = await ensureShare(db, deckId);
  return { deckId, code };
}

/** Append basic cards and their generated variants. */
export async function appendCards(
  db: AppDatabase,
  deckId: string,
  cards: Face[],
): Promise<string[]> {
  if (cards.length === 0) return [];
  const existing = await cardsInDeck(db, deckId);
  const start = nextPosition(existing);
  const ids: string[] = [];
  for (const [offset, card] of cards.entries()) {
    ids.push(
      await insertOne({
        db,
        deckId,
        card,
        position: start + offset,
        distractors: otherDefinitions(existing, cards, offset),
      }),
    );
  }
  return ids;
}

async function insertOne(input: Insert): Promise<string> {
  const cardId = await insertCard(input.db, {
    deckId: input.deckId,
    cardType: "basic",
    term: input.card.term,
    definition: input.card.definition,
    snippet: null,
    language: null,
    position: input.position,
    flagged: 0,
  });
  await storeVariants(input, cardId);
  return cardId;
}

async function storeVariants(input: Insert, cardId: string): Promise<void> {
  const drafts = await buildVariants({
    card: {
      cardType: "basic",
      term: input.card.term,
      definition: input.card.definition,
      snippet: null,
    },
    distractors: input.distractors,
    random: Math.random,
  });
  for (const draft of drafts) {
    await insertVariant(input.db, {
      cardId,
      kind: draft.kind,
      payload: JSON.stringify(draft.payload),
    });
  }
}

function otherDefinitions(
  existing: CardRow[],
  cards: Face[],
  offset: number,
): string[] {
  const all = [
    ...existing.map((card) => card.definition),
    ...cards.map((card) => card.definition),
  ];
  return all.filter((_, index) => index !== existing.length + offset);
}

function nextPosition(cards: CardRow[]): number {
  return cards.reduce((max, card) => Math.max(max, card.position), -1) + 1;
}
