import type { VariantDraft } from "./types";

const skipped = new Set(["the", "a", "an", "of", "to", "and", "or", "in", "on", "for"]);

/** Blank the longest content word in the answer. */
export function clozeVariant(answer: string): VariantDraft | null {
  const word = longestWord(answer);
  if (!word) return null;
  return {
    kind: "cloze",
    payload: { prompt: answer.replaceAll(word, "____"), answer: word },
  };
}

function longestWord(answer: string): string | null {
  let best = "";
  for (const token of answer.split(/\s+/u)) {
    const clean = token.replaceAll(/[^A-Za-z0-9_-]/gu, "");
    if (clean.length < 4 || skipped.has(clean.toLowerCase())) continue;
    if (clean.length > best.length) best = clean;
  }
  return best || null;
}
