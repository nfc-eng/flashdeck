import type { VariantDraft } from "./types";

export function reverseVariant(term: string, definition: string): VariantDraft | null {
  if (!term.trim() || !definition.trim()) return null;
  return {
    kind: "reverse",
    payload: { prompt: definition.trim(), answer: term.trim() },
  };
}
