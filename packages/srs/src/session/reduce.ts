import type { Confidence, Swipe } from "../grades/map-grade";
import type { MemoryCard } from "../schedule/types";
import { answerPrompt, skipPrompt } from "./prompts";
import { rate } from "./rate";
import { chooseSwipe, commitTyped, continueRound, reveal, undo } from "./steps";
import type { Session } from "./types";

export type Action =
  | { type: "reveal" }
  | { type: "commit"; commitment: "sure" | "unsure" }
  | { type: "swipe"; swipe: Swipe }
  | { type: "rate"; confidence: Confidence; memory: MemoryCard; now: number }
  | { type: "skip-prompt"; now: number }
  | { type: "answer-prompt" }
  | { type: "continue" }
  | { type: "undo" };

/** Fold one study action into the next session. The UI persists the log separately. */
export function reduceSession(session: Session, action: Action): Session {
  if (action.type === "reveal") return reveal(session);
  if (action.type === "commit") return commitTyped(session, action.commitment);
  if (action.type === "swipe") return chooseSwipe(session, action.swipe);
  if (action.type === "rate")
    return rate(session, action.confidence, action.memory, action.now);
  if (action.type === "skip-prompt") return skipPrompt(session, action.now);
  if (action.type === "answer-prompt") return answerPrompt(session);
  if (action.type === "continue") return continueRound(session);
  return undo(session);
}
