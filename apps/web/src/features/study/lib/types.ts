import type { VariantKind } from "@/features/variants";

export type StudyCard = {
  id: string;
  deckId: string;
  deckTitle: string;
  term: string;
  definition: string;
  snippet: string | null;
  cardType: string;
  flagged: boolean;
  roll: number;
  pick: number;
  priorSuccesses: number;
};

export type StudyBundle = {
  deckId: string;
  title: string;
  shareUrl: string;
  cards: StudyCard[];
  leftOut: number;
  variants: {
    id: string;
    cardId: string;
    kind: VariantKind;
    payload: Record<string, string | string[]>;
  }[];
  forcedKind: VariantKind | null;
};
