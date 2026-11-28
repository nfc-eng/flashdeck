import type { Confidence } from "./map-grade";

export const CONFIDENCE_LABELS = [
  "No idea",
  "Close",
  "Shaky",
  "Solid",
  "Locked in",
] as const;

/** Plain-language label for a stored 1-5 rating. */
export function confidenceLabel(confidence: Confidence): string {
  return CONFIDENCE_LABELS[confidence - 1] ?? "Shaky";
}
