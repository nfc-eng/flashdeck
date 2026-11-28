import { finishStep } from "./steps";
import type { Session } from "./types";

const week = 7 * 24 * 60 * 60 * 1000;

export function skipPrompt(session: Session, now: number): Session {
  const deckId = session.elaborate?.deckId;
  if (!deckId) return finishStep(session);
  const skips = (session.skipsInARow[deckId] ?? 0) + 1;
  return finishStep({
    ...session,
    skipsInARow: { ...session.skipsInARow, [deckId]: skips },
    deckBackoffUntil: backoff(session.deckBackoffUntil, deckId, skips, now),
    stats: { ...session.stats, promptsSkipped: session.stats.promptsSkipped + 1 },
    elaborate: null,
  });
}

export function answerPrompt(session: Session): Session {
  return finishStep({
    ...session,
    elaborate: null,
    stats: { ...session.stats, promptsAnswered: session.stats.promptsAnswered + 1 },
  });
}

function backoff(
  current: Record<string, number>,
  deckId: string,
  skips: number,
  now: number,
): Record<string, number> {
  if (skips < 3) return current;
  return { ...current, [deckId]: now + week };
}
