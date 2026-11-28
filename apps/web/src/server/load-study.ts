import { cardsInDeck, getDeck, variantsForDeck } from "@flashdeck/db";
import type { StudyBundle, StudyCard } from "@/features/study";
import type { VariantKind } from "@/features/variants";

import { database } from "./db";

const kinds = new Set<VariantKind>([
  "reverse",
  "cloze",
  "pick-one",
  "predict-output",
  "spot-the-bug",
]);

export async function loadStudy(
  deckId: string,
  forced: string | null,
): Promise<StudyBundle | null> {
  const db = await database();
  const deck = await getDeck(db, deckId);
  if (!deck) return null;
  const cards = await cardsInDeck(db, deckId);
  const variants = await variantsForDeck(db, deckId);
  return {
    deckId,
    title: deck.title,
    forcedKind:
      forced && kinds.has(forced as VariantKind) ? (forced as VariantKind) : null,
    cards: cards.map((card, index) => toCard(card, deck.title, index)),
    variants: variants.map((variant) => ({
      id: variant.id,
      cardId: variant.card_id,
      kind: variant.kind as VariantKind,
      payload: JSON.parse(variant.payload) as Record<string, string | string[]>,
    })),
  };
}

function toCard(
  card: {
    id: string;
    term: string;
    definition: string;
    snippet: string | null;
    card_type: string;
    flagged: number;
  },
  title: string,
  index: number,
): StudyCard {
  return {
    id: card.id,
    deckId: "",
    deckTitle: title,
    term: card.term,
    definition: card.definition,
    snippet: card.snippet,
    cardType: card.card_type,
    flagged: card.flagged === 1,
    roll: ((index * 17) % 100) / 100,
    pick: ((index * 29) % 100) / 100,
  };
}
