import type { StudyCard } from "./types";

export type Phase =
  "ask" | "answer" | "attempt" | "rate" | "feedback" | "summary" | "done";

export type Model = {
  queue: StudyCard[];
  phase: Phase;
  attempt: string;
  showAnswer: boolean;
  note: string | null;
  reviewed: number;
  roundSize: number;
  pendingSwipe: "left" | "right" | null;
  history: Snapshot[];
};

type Snapshot = {
  queue: StudyCard[];
  phase: Phase;
  attempt: string;
  showAnswer: boolean;
  note: string | null;
  reviewed: number;
  pendingSwipe: "left" | "right" | null;
};

export function openModel(cards: StudyCard[], auto: boolean, roundSize: number): Model {
  return {
    queue: cards,
    phase: cards.length === 0 ? "done" : auto ? "attempt" : "ask",
    attempt: "",
    showAnswer: false,
    note: null,
    reviewed: 0,
    roundSize,
    pendingSwipe: null,
    history: [],
  };
}

export function snapshot(model: Model): Snapshot {
  return {
    queue: model.queue,
    phase: model.phase,
    attempt: model.attempt,
    showAnswer: model.showAnswer,
    note: model.note,
    reviewed: model.reviewed,
    pendingSwipe: model.pendingSwipe,
  };
}

export function withHistory(
  model: Model,
  next: Omit<Model, "history" | "roundSize">,
): Model {
  return {
    ...next,
    roundSize: model.roundSize,
    history: [...model.history, snapshot(model)],
  };
}
