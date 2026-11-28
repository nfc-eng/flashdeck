import { mixDecks } from "./mix";

export type QueueCard = {
  id: string;
  deckId: string;
  dueAt: number | null;
  isNew: boolean;
};

export type QueueLimits = {
  now: number;
  reviewCap: number;
  newCap: number;
  reviewsDone: number;
  newDone: number;
  random: () => number;
};

/** Due reviews first, then new cards, each capped and mixed across decks. */
export function buildQueue(cards: QueueCard[], limits: QueueLimits): QueueCard[] {
  const due = mixDecks(
    cards.filter((card) => isDue(card, limits.now)),
    limits.random,
  ).slice(0, room(limits.reviewCap, limits.reviewsDone));
  const fresh = mixDecks(
    cards.filter((card) => card.isNew),
    limits.random,
  ).slice(0, room(limits.newCap, limits.newDone));
  return [...due, ...fresh];
}

function isDue(card: QueueCard, now: number): boolean {
  return !card.isNew && card.dueAt !== null && card.dueAt <= now;
}

function room(cap: number, done: number): number {
  return Math.max(0, cap - done);
}
