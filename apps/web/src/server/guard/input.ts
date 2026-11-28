import { z } from "zod";

export class InputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputError";
  }
}

const cardSchema = z.object({
  term: z.string().trim().min(1).max(280),
  definition: z.string().trim().min(1).max(4000),
});

const deckSchema = z.object({
  title: z.string().trim().max(120).optional(),
  cards: z.array(cardSchema).min(1).max(200),
});

const collectionTitleSchema = z.object({
  title: z.string().trim().min(1).max(120),
});

const cardFaceSchema = z.object({
  front: z.string().trim().min(1).max(280),
  back: z.string().trim().min(1).max(4000),
});

const importTextSchema = z.object({
  text: z.string().max(200_000),
});

const reviewSchema = z.object({
  clientEventId: z.string().trim().min(8).max(80),
  cardId: z.string().trim().min(8).max(80),
  deckId: z.string().trim().min(8).max(80),
  swipe: z.enum(["left", "right"]),
  confidence: z.number().int().min(1).max(5),
  mode: z.enum(["swipe", "typed", "cram"]),
  elapsedMs: z
    .number()
    .int()
    .min(0)
    .max(30 * 60 * 1000),
  variantId: z.string().max(80).nullable().optional(),
  variantKind: z.string().max(40).nullable().optional(),
  confidencePhase: z.enum(["pre", "post"]).optional(),
  autoGraded: z.boolean().optional(),
  holdout: z.boolean().optional(),
  cram: z.boolean().optional(),
  revertsClientEventId: z.string().trim().min(8).max(80).nullable().optional(),
});

export type DeckBody = z.infer<typeof deckSchema>;
export type ReviewBody = z.infer<typeof reviewSchema>;
export type CollectionTitle = z.infer<typeof collectionTitleSchema>;
export type CardFace = z.infer<typeof cardFaceSchema>;
export type ImportText = z.infer<typeof importTextSchema>;

export function parseDeck(value: unknown): DeckBody {
  return parse(deckSchema, value, "Deck input is invalid.");
}

export function parseCollectionTitle(value: unknown): CollectionTitle {
  return parse(collectionTitleSchema, value, "Name the collection.");
}

export function parseCardFace(value: unknown): CardFace {
  return parse(cardFaceSchema, value, "Card needs a front and a back.");
}

export function parseImportText(value: unknown): ImportText {
  return parse(importTextSchema, value, "Import text is too large.");
}

export function parseReview(value: unknown): ReviewBody {
  return parse(reviewSchema, value, "Review input is invalid.");
}

function parse<T>(schema: z.ZodType<T>, value: unknown, message: string): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new InputError(message);
  return parsed.data;
}
