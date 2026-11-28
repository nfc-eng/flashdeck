import type { Swipe } from "../grades/map-grade";
import type { MemoryCard } from "../schedule/types";
import type { StudyCard } from "./types";

export function advanceCard(
  card: StudyCard,
  swipe: Swipe,
  memory: MemoryCard,
  graduateAfter: number,
): StudyCard {
  const streak = swipe === "right" ? card.streak + 1 : 0;
  const successes = swipe === "right" ? card.successes + 1 : card.successes;
  const lapses = swipe === "left" ? card.lapses + 1 : card.lapses;
  const stillNew = card.isNew && streak < graduateAfter;
  return { ...card, streak, successes, lapses, memory, isNew: stillNew };
}

export function missNote(swipe: Swipe, confidence: number): string | null {
  if (swipe === "left" && confidence >= 3) {
    return "You were sure, and the answer was different. This card comes back in a few cards.";
  }
  return null;
}
