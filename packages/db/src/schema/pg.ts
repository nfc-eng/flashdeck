import { bigint, doublePrecision, integer, pgTable, text } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  displayName: text("display_name").notNull(),
  plan: text("plan").notNull(),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
});

export const decks = pgTable("decks", {
  id: text("id").primaryKey(),
  ownerUserId: text("owner_user_id"),
  ownerDeviceId: text("owner_device_id"),
  title: text("title").notNull(),
  visibility: text("visibility").notNull(),
  promptsEnabled: integer("prompts_enabled").notNull(),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
  updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
});

export const cards = pgTable("cards", {
  id: text("id").primaryKey(),
  deckId: text("deck_id").notNull(),
  cardType: text("card_type").notNull(),
  term: text("term").notNull(),
  definition: text("definition").notNull(),
  snippet: text("snippet"),
  language: text("language"),
  position: integer("position").notNull(),
  flagged: integer("flagged").notNull(),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
  updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
});

export const cardVariants = pgTable("card_variants", {
  id: text("id").primaryKey(),
  cardId: text("card_id").notNull(),
  kind: text("kind").notNull(),
  payload: text("payload").notNull(),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
});

export const reviewLogs = pgTable("review_logs", {
  id: text("id").primaryKey(),
  clientEventId: text("client_event_id").notNull(),
  cardId: text("card_id").notNull(),
  deckId: text("deck_id").notNull(),
  userId: text("user_id"),
  deviceId: text("device_id"),
  reviewedAt: bigint("reviewed_at", { mode: "number" }).notNull(),
  swipe: text("swipe").notNull(),
  confidence: integer("confidence").notNull(),
  grade: integer("grade").notNull(),
  mode: text("mode").notNull(),
  elapsedMs: integer("elapsed_ms").notNull(),
  stabilityBefore: doublePrecision("stability_before"),
  difficultyBefore: doublePrecision("difficulty_before"),
  dueBefore: bigint("due_before", { mode: "number" }),
  retrievability: doublePrecision("retrievability"),
  stateBefore: text("state_before"),
  stabilityAfter: doublePrecision("stability_after"),
  difficultyAfter: doublePrecision("difficulty_after"),
  dueAfter: bigint("due_after", { mode: "number" }),
  stateAfter: text("state_after"),
  countsForSchedule: integer("counts_for_schedule").notNull(),
  revertsId: text("reverts_id"),
  variantId: text("variant_id"),
  variantKind: text("variant_kind"),
  confidencePhase: text("confidence_phase").notNull(),
  autoGraded: integer("auto_graded").notNull(),
  holdout: integer("holdout").notNull(),
});

export const cardStates = pgTable("card_states", {
  ownerKey: text("owner_key").notNull(),
  cardId: text("card_id").notNull(),
  deckId: text("deck_id").notNull(),
  fsrsJson: text("fsrs_json").notNull(),
  fsrsState: text("fsrs_state").notNull(),
  stability: doublePrecision("stability").notNull(),
  difficulty: doublePrecision("difficulty").notNull(),
  due: bigint("due", { mode: "number" }).notNull(),
  reps: integer("reps").notNull(),
  lapses: integer("lapses").notNull(),
  successes: integer("successes").notNull(),
  updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
});
