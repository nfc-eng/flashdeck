import type { Session, Snapshot } from "./types";

export function snapshot(session: Session): Snapshot {
  return {
    queue: session.queue,
    phase: session.phase,
    swipe: session.swipe,
    reviewedThisRound: session.reviewedThisRound,
    stats: session.stats,
    elaborate: session.elaborate,
    promptsThisSession: session.promptsThisSession,
    cardsSincePrompt: session.cardsSincePrompt,
    skipsInARow: session.skipsInARow,
    deckBackoffUntil: session.deckBackoffUntil,
    lastPromptAt: session.lastPromptAt,
    note: session.note,
    commitment: session.commitment,
  };
}
