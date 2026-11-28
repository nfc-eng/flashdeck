import type { VariantDraft } from "./types";

/** Multiple choice. Distractors come from other cards in the same deck. */
export function pickOneVariant(input: {
  prompt: string;
  answer: string;
  distractors: string[];
  random: () => number;
}): VariantDraft | null {
  const answer = input.answer.trim();
  const extras = uniqueDistractors(input.distractors, answer).slice(0, 3);
  if (!input.prompt.trim() || !answer || extras.length === 0) return null;
  return {
    kind: "pick-one",
    payload: {
      prompt: input.prompt.trim(),
      answer,
      choices: shuffle([answer, ...extras], input.random),
    },
  };
}

function uniqueDistractors(values: string[], answer: string): string[] {
  const seen = new Set<string>([answer]);
  const extras: string[] = [];
  for (const value of values) {
    const trimmed = value.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    extras.push(trimmed);
  }
  return extras;
}

function shuffle(values: string[], random: () => number): string[] {
  const copy = [...values];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    const current = copy[index];
    const other = copy[swap];
    if (current === undefined || other === undefined) continue;
    copy[index] = other;
    copy[swap] = current;
  }
  return copy;
}
