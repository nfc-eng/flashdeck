import type { StudyCard } from "./types";
import { openModel, snapshot, withHistory, type Model, type Phase } from "./machine";

export function advance(
  model: Model,
  swipe: "left" | "right",
  note: string | null,
  autoNext: boolean,
): Model {
  const current = model.queue[0];
  if (!current) return model;
  const queue = place(model.queue.slice(1), current, swipe);
  const reviewed = model.reviewed + 1;
  const phase = nextPhase(queue, reviewed, model.roundSize, autoNext);
  return {
    ...model,
    queue,
    phase,
    attempt: "",
    showAnswer: false,
    note,
    reviewed,
    pendingSwipe: null,
    history: [...model.history, snapshot(model)],
  };
}

/** A locked answer has no swipe yet. Keep that state so undo can return to it. */
export function rateLocked(
  model: Model,
  swipe: "left" | "right",
  note: string | null,
): Model {
  return withHistory(model, {
    queue: model.queue,
    phase: "feedback",
    attempt: model.attempt,
    showAnswer: true,
    note,
    reviewed: model.reviewed,
    pendingSwipe: swipe,
  });
}

export function undoModel(model: Model): Model {
  const previous = model.history.at(-1);
  if (!previous) return model;
  return { ...model, ...previous, history: model.history.slice(0, -1) };
}

function place(
  rest: StudyCard[],
  card: StudyCard,
  swipe: "left" | "right",
): StudyCard[] {
  if (swipe === "right") return rest;
  const next = [...rest];
  next.splice(Math.min(next.length, 4), 0, {
    ...card,
    roll: Math.random(),
    pick: Math.random(),
    priorSuccesses: 0,
  });
  return next;
}

function nextPhase(
  queue: StudyCard[],
  reviewed: number,
  roundSize: number,
  autoNext: boolean,
): Phase {
  if (queue.length === 0) return "done";
  if (reviewed % roundSize === 0) return "summary";
  return autoNext ? "attempt" : "ask";
}

export function freshPhase(auto: boolean): Phase {
  return auto ? "attempt" : "ask";
}

export { openModel };
