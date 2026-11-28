import type { StoredVariant, VariantKind } from "./types";

export type Selection =
  { holdout: true; variant: null } | { holdout: false; variant: StoredVariant };

/** One review in five keeps the original card. The rest lean toward weaker kinds. */
export function selectVariant(input: {
  roll: number;
  pick: number;
  variants: StoredVariant[];
  weakness: Partial<Record<VariantKind, number>>;
  forcedKind?: VariantKind;
}): Selection {
  const forced = input.forcedKind
    ? input.variants.find((variant) => variant.kind === input.forcedKind)
    : undefined;
  if (forced) return { holdout: false, variant: forced };
  if (input.variants.length === 0 || input.roll < 0.2)
    return { holdout: true, variant: null };
  return {
    holdout: false,
    variant: pickWeighted(input.variants, input.weakness, input.pick),
  };
}

export function pickWeighted(
  variants: StoredVariant[],
  weakness: Partial<Record<VariantKind, number>>,
  pick: number,
): StoredVariant {
  const weights = variants.map((variant) => 1 + (weakness[variant.kind] ?? 0));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let cursor = Math.min(Math.max(pick, 0), 0.999999) * total;
  for (let index = 0; index < variants.length; index += 1) {
    cursor -= weights[index] ?? 0;
    const variant = variants[index];
    if (cursor <= 0 && variant) return variant;
  }
  return variants.at(-1) as StoredVariant;
}
