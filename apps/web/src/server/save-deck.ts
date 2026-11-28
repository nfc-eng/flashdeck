import { insertCard, insertDeck, insertVariant, ensureShare } from "@flashdeck/db";
import { buildVariants } from "@/features/variants";

import { database } from "./db";

export async function saveDeck(input: {
  title: string;
  deviceId: string;
  userId: string | null;
  cards: { term: string; definition: string }[];
}): Promise<{ deckId: string; code: string }> {
  const db = await database();
  const deckId = await insertDeck(db, {
    title: input.title,
    deviceId: input.deviceId,
    userId: input.userId,
  });
  for (const [index, card] of input.cards.entries()) {
    const cardId = await insertCard(db, {
      deckId,
      cardType: "basic",
      term: card.term,
      definition: card.definition,
      snippet: null,
      language: null,
      position: index,
      flagged: 0,
    });
    const drafts = await buildVariants({
      card: {
        cardType: "basic",
        term: card.term,
        definition: card.definition,
        snippet: null,
      },
      distractors: input.cards
        .filter((_, other) => other !== index)
        .map((other) => other.definition),
      random: Math.random,
    });
    for (const draft of drafts) {
      await insertVariant(db, {
        cardId,
        kind: draft.kind,
        payload: JSON.stringify(draft.payload),
      });
    }
  }
  const code = await ensureShare(db, deckId);
  return { deckId, code };
}
