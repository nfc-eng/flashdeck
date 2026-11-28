import { buildQueue } from "@flashdeck/srs";
import {
  cardsInDeck,
  cardStatesForDeck,
  ensureShare,
  getDeck,
  variantsForDeck,
  type AppDatabase,
  type CardRow,
  type CardStateRow,
} from "@flashdeck/db";
import type { StudyBundle, StudyCard } from "@/features/study";
import type { VariantKind } from "@/features/variants";

import { shareUrl } from "./config";
import { database } from "./db";
import { owner, ownerKey } from "./owner";

const NEW_CAP = 20;
const REVIEW_CAP = 100;

const kinds = new Set<VariantKind>([
  "reverse",
  "cloze",
  "pick-one",
  "predict-output",
  "spot-the-bug",
]);

export type StudyOptions = {
  ownerKey: string;
  now: number;
  random: () => number;
};

export async function loadStudy(
  deckId: string,
  forced: string | null,
): Promise<StudyBundle | null> {
  const who = await owner();
  if (who.rejected) return null;
  return buildStudy(await database(), deckId, forced, {
    ownerKey: ownerKey(who),
    now: Date.now(),
    random: Math.random,
  });
}

export async function buildStudy(
  db: AppDatabase,
  deckId: string,
  forced: string | null,
  options: StudyOptions,
): Promise<StudyBundle | null> {
  const deck = await getDeck(db, deckId);
  if (!deck) return null;
  const cards = await cardsInDeck(db, deckId);
  const states = await cardStatesForDeck(db, options.ownerKey, deckId);
  const chosen = pickCards(cards, states, deck.title, options);
  const ids = new Set(chosen.map((card) => card.id));
  return {
    deckId,
    title: deck.title,
    shareUrl: shareUrl(await ensureShare(db, deckId)),
    forcedKind: forcedKind(forced),
    cards: pinOriginal(forced, chosen),
    leftOut: countQueue(cards, states, options.now).leftOut,
    variants: mapVariants(await variantsForDeck(db, deckId), ids),
  };
}

export function countQueue(
  cards: CardRow[],
  states: CardStateRow[],
  now: number,
): { queued: number; leftOut: number } {
  const byState = new Map(states.map((state) => [state.card_id, state]));
  const queued = buildQueue(
    cards.map((card) => toQueue(card, byState.get(card.id) ?? null)),
    limits(now),
  ).length;
  const eligible = cards.filter((card) =>
    waiting(byState.get(card.id) ?? null, now),
  ).length;
  return { queued, leftOut: Math.max(0, eligible - queued) };
}

function pickCards(
  cards: CardRow[],
  states: CardStateRow[],
  title: string,
  options: StudyOptions,
): StudyCard[] {
  const byState = new Map(states.map((state) => [state.card_id, state]));
  const queue = buildQueue(
    cards.map((card) => toQueue(card, byState.get(card.id) ?? null)),
    { ...limits(options.now), random: options.random },
  );
  const wanted = new Set(queue.map((item) => item.id));
  const dueIds = new Set(queue.filter((item) => !item.isNew).map((item) => item.id));
  const chosen = cards.filter((card) => wanted.has(card.id));
  const ordered = [
    ...chosen.filter((card) => dueIds.has(card.id)),
    ...chosen.filter((card) => !dueIds.has(card.id)),
  ];
  return ordered.map((card) =>
    toStudy(card, byState.get(card.id) ?? null, title, options.random),
  );
}

function limits(now: number) {
  return {
    now,
    reviewCap: REVIEW_CAP,
    newCap: NEW_CAP,
    reviewsDone: 0,
    newDone: 0,
    random: () => 0,
  };
}

function waiting(state: CardStateRow | null, now: number): boolean {
  return state === null || state.due <= now;
}

function toQueue(card: CardRow, state: CardStateRow | null) {
  return {
    id: card.id,
    deckId: card.deck_id,
    dueAt: state ? state.due : null,
    isNew: state === null,
  };
}

function toStudy(
  card: CardRow,
  state: CardStateRow | null,
  title: string,
  random: () => number,
): StudyCard {
  return {
    id: card.id,
    deckId: card.deck_id,
    deckTitle: title,
    term: card.term,
    definition: card.definition,
    snippet: card.snippet,
    cardType: card.card_type,
    flagged: card.flagged === 1,
    roll: random(),
    pick: random(),
    priorSuccesses: state?.successes ?? 0,
  };
}

function mapVariants(
  variants: { id: string; card_id: string; kind: string; payload: string }[],
  ids: Set<string>,
) {
  return variants
    .filter((variant) => ids.has(variant.card_id))
    .map((variant) => ({
      id: variant.id,
      cardId: variant.card_id,
      kind: variant.kind as VariantKind,
      payload: JSON.parse(variant.payload) as Record<string, string | string[]>,
    }));
}

function forcedKind(forced: string | null): VariantKind | null {
  if (forced && kinds.has(forced as VariantKind)) return forced as VariantKind;
  return null;
}

// Roll below 0.2 studies the original wording. face=original pins that.
function pinOriginal(forced: string | null, cards: StudyCard[]): StudyCard[] {
  if (forced !== "original") return cards;
  return cards.map((card) => ({ ...card, roll: 0 }));
}
