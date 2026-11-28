export type DeckItem = {
  id: string;
  deckId: string;
};

/** Group cards by deck, keeping the first-seen deck order. */
export function groupByDeck<T extends DeckItem>(cards: T[]): T[][] {
  const order: string[] = [];
  const buckets = new Map<string, T[]>();
  for (const card of cards) {
    const bucket = buckets.get(card.deckId);
    if (bucket) {
      bucket.push(card);
      continue;
    }
    order.push(card.deckId);
    buckets.set(card.deckId, [card]);
  }
  return order.map((id) => buckets.get(id) ?? []);
}
