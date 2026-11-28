import type { Swipe } from "../grades/map-grade";
import type { PromptKind } from "../prompts/policy";
import type { MemoryCard } from "../schedule/types";

export type Phase = "prompt" | "answer" | "rate" | "elaborate" | "summary" | "done";

export type Counts = [number, number, number, number, number, number];

export type StudyCard = {
  id: string;
  deckId: string;
  deckTitle: string;
  term: string;
  definition: string;
  cardType: "basic" | "cloze";
  flagged: boolean;
  isNew: boolean;
  streak: number;
  successes: number;
  lapses: number;
  memory: MemoryCard | null;
};

export type SessionStats = {
  reviewed: number;
  right: number;
  left: number;
  undos: number;
  promptsSkipped: number;
  promptsAnswered: number;
  ratingsAfterLeft: Counts;
  ratingsAfterRight: Counts;
};

export type Elaborate = {
  cardId: string;
  deckId: string;
  kind: PromptKind;
};

export type Session = {
  queue: StudyCard[];
  phase: Phase;
  swipe: Swipe | null;
  roundSize: number;
  reviewedThisRound: number;
  history: Snapshot[];
  stats: SessionStats;
  elaborate: Elaborate | null;
  graduateAfter: number;
  promptsEnabled: boolean;
  deckPromptsOff: string[];
  skipsInARow: Record<string, number>;
  deckBackoffUntil: Record<string, number>;
  promptsThisSession: number;
  cardsSincePrompt: number;
  lastPromptAt: Record<string, number>;
  cram: boolean;
  note: string | null;
  commitment: "sure" | "unsure" | null;
};

export type Snapshot = {
  queue: StudyCard[];
  phase: Phase;
  swipe: Swipe | null;
  reviewedThisRound: number;
  stats: SessionStats;
  elaborate: Elaborate | null;
  promptsThisSession: number;
  cardsSincePrompt: number;
  skipsInARow: Record<string, number>;
  deckBackoffUntil: Record<string, number>;
  lastPromptAt: Record<string, number>;
  note: string | null;
  commitment: "sure" | "unsure" | null;
};
