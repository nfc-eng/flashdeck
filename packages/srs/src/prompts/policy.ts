import type { Confidence, Swipe } from "../grades/map-grade";

const fourDays = 4 * 24 * 60 * 60 * 1000;

export type PromptInput = {
  enabled: boolean;
  deckOff: boolean;
  skipsInARow: number;
  promptsThisSession: number;
  cardsSincePrompt: number;
  firstExposure: boolean;
  lastPromptAt: number | null;
  now: number;
  confidence: Confidence;
  swipe: Swipe;
  lapses: number;
};

/** Explain and example prompts stay rare. The stricter PRD caps win over the looser UI cap. */
export function shouldPrompt(input: PromptInput): boolean {
  if (!allowed(input)) return false;
  return triggered(input);
}

function allowed(input: PromptInput): boolean {
  if (!input.enabled || input.deckOff) return false;
  if (input.skipsInARow >= 3 || input.promptsThisSession >= 3) return false;
  if (input.cardsSincePrompt < 10 || input.firstExposure) return false;
  if (input.lastPromptAt === null) return true;
  return input.now - input.lastPromptAt >= fourDays;
}

function triggered(input: PromptInput): boolean {
  if (input.confidence <= 2) return true;
  if (input.swipe === "left" && input.confidence >= 3) return true;
  return input.lapses >= 3;
}

export type PromptKind = "explain" | "example";

/** Alternate the two prompt kinds so a card does not get both at once. */
export function promptKind(count: number): PromptKind {
  return count % 2 === 0 ? "explain" : "example";
}
