import type { StudyCard } from "./types";
import { openModel, snapshot, type Model, type Phase } from "./machine";

/** A rated attempt stays on screen, and Undo returns to the choices. */
export function commitAttempt(
  model: Model,
  swipe: "left" | "right",
  note: string | null,
): Model {
  const before = snapshot(model);
  return {
    ...model,
    showAnswer: true,
    phase: "feedback",
    pendingSwipe: swipe,
    note,
    history: [
      ...model.history,
      {
        ...before,
        phase: "attempt",
        attempt: "",
        showAnswer: false,
        note: null,
        pendingSwipe: null,
      },
    ],
  };
}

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
