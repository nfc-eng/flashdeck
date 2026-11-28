export type GradeRow = { holdout: number; variant_kind: string | null; grade: number };

export type Rate = { seen: number; recalled: number };

/** Recall means the grade was not Again. */
export function summarize(rows: GradeRow[]): {
  holdout: Rate;
  variant: Rate;
  kinds: { kind: string; rate: Rate }[];
} {
  const kinds = new Map<string, GradeRow[]>();
  for (const row of rows) {
    if (row.holdout === 1 || !row.variant_kind) continue;
    const bucket = kinds.get(row.variant_kind) ?? [];
    bucket.push(row);
    kinds.set(row.variant_kind, bucket);
  }
  return {
    holdout: rate(rows.filter((row) => row.holdout === 1)),
    variant: rate(rows.filter((row) => row.holdout === 0)),
    kinds: [...kinds.entries()].map(([kind, bucket]) => ({ kind, rate: rate(bucket) })),
  };
}

function rate(rows: GradeRow[]): Rate {
  return {
    seen: rows.length,
    recalled: rows.filter((row) => row.grade > 1).length,
  };
}
