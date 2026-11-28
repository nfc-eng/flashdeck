import type { Confidence, Swipe } from "../grades/map-grade";
import type { Counts, SessionStats } from "./types";

export function bumpStats(
  stats: SessionStats,
  swipe: Swipe,
  confidence: Confidence,
): SessionStats {
  const ratings =
    swipe === "left"
      ? { ratingsAfterLeft: addCount(stats.ratingsAfterLeft, confidence) }
      : { ratingsAfterRight: addCount(stats.ratingsAfterRight, confidence) };
  return {
    ...stats,
    ...ratings,
    reviewed: stats.reviewed + 1,
    right: stats.right + (swipe === "right" ? 1 : 0),
    left: stats.left + (swipe === "left" ? 1 : 0),
  };
}

function addCount(values: Counts, index: number): Counts {
  const next: Counts = [
    values[0],
    values[1],
    values[2],
    values[3],
    values[4],
    values[5],
  ];
  next[index] = (next[index] ?? 0) + 1;
  return next;
}
