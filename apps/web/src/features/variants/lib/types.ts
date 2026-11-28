export type VariantKind =
  "reverse" | "cloze" | "pick-one" | "predict-output" | "spot-the-bug";

export type VariantDraft = {
  kind: VariantKind;
  payload: Record<string, string | string[]>;
};

export type StoredVariant = {
  id: string;
  kind: VariantKind;
  payload: Record<string, string | string[]>;
};

export const AUTO_GRADED: ReadonlySet<VariantKind> = new Set([
  "pick-one",
  "predict-output",
  "spot-the-bug",
]);
