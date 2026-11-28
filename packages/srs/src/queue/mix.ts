import type { DeckItem } from "./group";
import { groupByDeck } from "./group";
import { interleave } from "./interleave";
import { shuffleWith } from "./shuffle";

/** Shuffle inside each deck, shuffle the deck order, then interleave. */
export function mixDecks<T extends DeckItem>(items: T[], random: () => number): T[] {
  const groups = groupByDeck(items).map((group) => shuffleWith(group, random));
  return interleave(shuffleWith(groups, random));
}
