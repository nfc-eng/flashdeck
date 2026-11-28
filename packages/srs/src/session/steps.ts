import type { Swipe } from "../grades/map-grade";
import type { Session } from "./types";

export function reveal(session: Session): Session {
  if (session.phase !== "prompt") return session;
  return { ...session, phase: "answer", note: null };
}

export function commitTyped(session: Session, commitment: "sure" | "unsure"): Session {
  if (session.phase !== "prompt") return session;
  return { ...session, commitment, phase: "answer", note: null };
}

export function chooseSwipe(session: Session, swipe: Swipe): Session {
  if (session.phase !== "answer") return session;
  return { ...session, phase: "rate", swipe };
}

export function finishStep(session: Session): Session {
  if (session.queue.length === 0) return { ...session, phase: "done", elaborate: null };
  if (session.reviewedThisRound >= session.roundSize) {
    return { ...session, phase: "summary", elaborate: null };
  }
  return { ...session, phase: "prompt", elaborate: null };
}

export function continueRound(session: Session): Session {
  if (session.queue.length === 0) return { ...session, phase: "done" };
  return { ...session, phase: "prompt", reviewedThisRound: 0 };
}

export function undo(session: Session): Session {
  const previous = session.history.at(-1);
  if (!previous) return session;
  return {
    ...session,
    ...previous,
    history: session.history.slice(0, -1),
    stats: { ...previous.stats, undos: previous.stats.undos + 1 },
  };
}
