import type { Session, SessionStats, StudyCard } from "./types";

export function emptyStats(): SessionStats {
  return {
    reviewed: 0,
    right: 0,
    left: 0,
    undos: 0,
    promptsSkipped: 0,
    promptsAnswered: 0,
    ratingsAfterLeft: [0, 0, 0, 0, 0, 0],
    ratingsAfterRight: [0, 0, 0, 0, 0, 0],
  };
}

export function createSession(input: {
  cards: StudyCard[];
  roundSize: number;
  graduateAfter: number;
  promptsEnabled: boolean;
  deckPromptsOff: string[];
  cram: boolean;
}): Session {
  return {
    queue: input.cards,
    phase: input.cards.length === 0 ? "done" : "prompt",
    swipe: null,
    roundSize: input.roundSize,
    reviewedThisRound: 0,
    history: [],
    stats: emptyStats(),
    elaborate: null,
    graduateAfter: input.graduateAfter,
    promptsEnabled: input.promptsEnabled,
    deckPromptsOff: input.deckPromptsOff,
    skipsInARow: {},
    deckBackoffUntil: {},
    promptsThisSession: 0,
    cardsSincePrompt: 10,
    lastPromptAt: {},
    cram: input.cram,
    note: null,
    commitment: null,
  };
}
