import {
  selectVariant,
  AUTO_GRADED,
  type StoredVariant,
  type VariantKind,
} from "@/features/variants";

export type Face = {
  holdout: boolean;
  autoGraded: boolean;
  kind: string;
  variantId: string | null;
  prompt: string;
  answer: string;
  snippet: string | null;
  choices: string[] | null;
};

type CardFace = {
  term: string;
  definition: string;
  snippet: string | null;
};

/** Pick the text this review shows. A forced kind is for a direct study link. */
export function faceFor(input: {
  card: CardFace;
  variants: StoredVariant[];
  roll: number;
  pick: number;
  weakness: Partial<Record<VariantKind, number>>;
  forcedKind: VariantKind | null;
}): Face {
  const selection = selectVariant({
    roll: input.roll,
    pick: input.pick,
    variants: input.variants,
    weakness: input.weakness,
    ...(input.forcedKind ? { forcedKind: input.forcedKind } : {}),
  });
  if (selection.holdout || !selection.variant) return originalFace(input.card);
  return variantFace(input.card, selection.variant);
}

function originalFace(card: CardFace): Face {
  return {
    holdout: true,
    autoGraded: false,
    kind: "original",
    variantId: null,
    prompt: card.term,
    answer: card.definition,
    snippet: card.snippet,
    choices: null,
  };
}

function variantFace(card: CardFace, variant: StoredVariant): Face {
  const choices = variant.payload["choices"];
  return {
    holdout: false,
    autoGraded: AUTO_GRADED.has(variant.kind),
    kind: variant.kind,
    variantId: variant.id,
    prompt: text(variant.payload["prompt"], card.term),
    answer: text(variant.payload["answer"], card.definition),
    snippet: textOrNull(variant.payload["snippet"]) ?? card.snippet,
    choices: Array.isArray(choices) ? choices : null,
  };
}

function text(value: string | string[] | undefined, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function textOrNull(value: string | string[] | undefined): string | null {
  return typeof value === "string" ? value : null;
}
