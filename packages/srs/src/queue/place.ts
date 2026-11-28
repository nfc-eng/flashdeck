import type { Swipe } from "../grades/map-grade";

/** Put a missed or still-learning card a few places later. Graduated cards leave. */
export function placeAfterAnswer<T extends { isNew: boolean; streak: number }>(input: {
  rest: T[];
  card: T;
  swipe: Swipe;
  graduateAfter: number;
  cram: boolean;
}): T[] {
  if (input.cram) return placeCram(input.rest, input.card, input.swipe);
  if (input.swipe === "left") return insertLater(input.rest, input.card, 4);
  if (input.card.isNew && input.card.streak < input.graduateAfter) {
    return insertLater(input.rest, input.card, 3);
  }
  return input.rest;
}

function placeCram<T>(rest: T[], card: T, swipe: Swipe): T[] {
  if (swipe === "left") return insertLater(rest, card, 2);
  return rest;
}

function insertLater<T>(items: T[], item: T, gap: number): T[] {
  const next = [...items];
  next.splice(Math.min(next.length, gap), 0, item);
  return next;
}
