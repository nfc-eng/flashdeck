import type { Confidence, Swipe } from "../grades/map-grade";
import { placeAfterAnswer } from "../queue/place";
import { promptKind, shouldPrompt } from "../prompts/policy";
import type { MemoryCard } from "../schedule/types";
import { advanceCard, missNote } from "./cards";
import { snapshot } from "./snapshot";
import { bumpStats } from "./stats";
import { finishStep } from "./steps";
import type { Session, StudyCard } from "./types";

export function rate(
  session: Session,
  confidence: Confidence,
  memory: MemoryCard,
  now: number,
): Session {
  const current = session.queue[0];
  if (!current || !session.swipe || session.phase !== "rate") return session;
  const next = afterRate(session, current, confidence, memory);
  if (
    !wantsPrompt({
      session: next,
      card: current,
      confidence,
      swipe: session.swipe,
      now,
    })
  ) {
    return finishStep(next);
  }
  return openPrompt(next, current, now);
}

function afterRate(
  session: Session,
  current: StudyCard,
  confidence: Confidence,
  memory: MemoryCard,
): Session {
  const swipe = session.swipe ?? "right";
  const card = advanceCard(current, swipe, memory, session.graduateAfter);
  return {
    ...session,
    queue: placeAfterAnswer({
      rest: session.queue.slice(1),
      card,
      swipe,
      graduateAfter: session.graduateAfter,
      cram: session.cram,
    }),
    swipe: null,
    history: [...session.history, snapshot(session)],
    stats: bumpStats(session.stats, swipe, confidence),
    reviewedThisRound: session.reviewedThisRound + 1,
    note: missNote(swipe, confidence),
    cardsSincePrompt: session.cardsSincePrompt + 1,
    commitment: null,
  };
}

function wantsPrompt(input: {
  session: Session;
  card: StudyCard;
  confidence: Confidence;
  swipe: Swipe;
  now: number;
}): boolean {
  const { session, card, confidence, swipe, now } = input;
  if (session.cram) return false;
  const backoff = session.deckBackoffUntil[card.deckId] ?? null;
  return shouldPrompt({
    enabled: session.promptsEnabled && (backoff === null || now >= backoff),
    deckOff: session.deckPromptsOff.includes(card.deckId),
    skipsInARow: session.skipsInARow[card.deckId] ?? 0,
    promptsThisSession: session.promptsThisSession,
    cardsSincePrompt: session.cardsSincePrompt,
    firstExposure: card.successes === 0 && card.lapses === 0,
    lastPromptAt: session.lastPromptAt[card.id] ?? null,
    now,
    confidence,
    swipe,
    lapses: card.lapses,
  });
}

function openPrompt(session: Session, card: StudyCard, now: number): Session {
  return {
    ...session,
    phase: "elaborate",
    cardsSincePrompt: 0,
    promptsThisSession: session.promptsThisSession + 1,
    skipsInARow: { ...session.skipsInARow, [card.deckId]: 0 },
    lastPromptAt: { ...session.lastPromptAt, [card.id]: now },
    elaborate: {
      cardId: card.id,
      deckId: card.deckId,
      kind: promptKind(session.promptsThisSession),
    },
  };
}
