import type { VariantKind } from "./types";

export type KindTally = { seen: number; again: number };

/** Again-rate per variant kind. Higher means the kind is going worse. */
export function weaknessFromGrades(
  rows: { kind: VariantKind | null; grade: number; holdout: boolean }[],
): Partial<Record<VariantKind, number>> {
  const tallies = new Map<VariantKind, KindTally>();
  for (const row of rows) {
    if (row.holdout || !row.kind) continue;
    const tally = tallies.get(row.kind) ?? { seen: 0, again: 0 };
    tally.seen += 1;
    if (row.grade === 1) tally.again += 1;
    tallies.set(row.kind, tally);
  }
  const weakness: Partial<Record<VariantKind, number>> = {};
  for (const [kind, tally] of tallies) {
    if (tally.seen > 0) weakness[kind] = tally.again / tally.seen;
  }
  return weakness;
}
