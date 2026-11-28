export const RATING_GAPS = [
  { short: "10m", spoken: "10 minutes" },
  { short: "1d", spoken: "1 day" },
  { short: "3d", spoken: "3 days" },
  { short: "6d", spoken: "6 days" },
  { short: "2w", spoken: "2 weeks" },
] as const;

export type Gap = (typeof RATING_GAPS)[number];

export type SwipeSide = "left" | "right";

export function stackLayers(remaining: number): number {
  return Math.min(2, Math.max(0, remaining - 1));
}

export function promptClass(text: string): string {
  if (text.length <= 40) return "text-3xl";
  if (text.length <= 90) return "text-2xl";
  return "text-xl";
}

export function confidenceName(
  confidence: number,
  label: string,
  spoken: string,
): string {
  return `Confidence ${confidence} of 5, ${label.toLowerCase()}, next review in ${spoken}`;
}

export function cardTint(
  offset: number,
  pending: SwipeSide | null,
): "good" | "miss" | null {
  if (pending === "right" || offset > 0) return "good";
  if (pending === "left" || offset < 0) return "miss";
  return null;
}

export function showChip(
  offset: number,
  pending: SwipeSide | null,
): "good" | "miss" | null {
  if (pending === "right" || offset > 40) return "good";
  if (pending === "left" || offset < -40) return "miss";
  return null;
}

export function roundTally(
  swipes: (SwipeSide | null)[],
  roundSize: number,
): { hits: number; misses: number; warn: boolean } | null {
  const slice = swipes.slice(-roundSize);
  const hits = slice.filter((swipe) => swipe === "right").length;
  const misses = slice.filter((swipe) => swipe === "left").length;
  if (hits + misses === 0) return null;
  return { hits, misses, warn: misses / (hits + misses) >= 0.4 };
}
