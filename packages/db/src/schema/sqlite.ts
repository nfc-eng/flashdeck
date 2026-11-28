import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  displayName: text("display_name").notNull(),
  plan: text("plan").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const decks = sqliteTable("decks", {
  id: text("id").primaryKey(),
  ownerUserId: text("owner_user_id"),
  ownerDeviceId: text("owner_device_id"),
  title: text("title").notNull(),
  visibility: text("visibility").notNull(),
  promptsEnabled: integer("prompts_enabled").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const cards = sqliteTable("cards", {
  id: text("id").primaryKey(),
  deckId: text("deck_id").notNull(),
  cardType: text("card_type").notNull(),
  term: text("term").notNull(),
  definition: text("definition").notNull(),
  snippet: text("snippet"),
  language: text("language"),
  position: integer("position").notNull(),
  flagged: integer("flagged").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const cardVariants = sqliteTable("card_variants", {
  id: text("id").primaryKey(),
  cardId: text("card_id").notNull(),
  kind: text("kind").notNull(),
  payload: text("payload").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const reviewLogs = sqliteTable("review_logs", {
  id: text("id").primaryKey(),
  clientEventId: text("client_event_id").notNull(),
  cardId: text("card_id").notNull(),
  deckId: text("deck_id").notNull(),
  userId: text("user_id"),
  deviceId: text("device_id"),
  reviewedAt: integer("reviewed_at").notNull(),
  swipe: text("swipe").notNull(),
  confidence: integer("confidence").notNull(),
  grade: integer("grade").notNull(),
  mode: text("mode").notNull(),
  elapsedMs: integer("elapsed_ms").notNull(),
  stabilityBefore: real("stability_before"),
  difficultyBefore: real("difficulty_before"),
  dueBefore: integer("due_before"),
  retrievability: real("retrievability"),
  stateBefore: text("state_before"),
  stabilityAfter: real("stability_after"),
  difficultyAfter: real("difficulty_after"),
  dueAfter: integer("due_after"),
  stateAfter: text("state_after"),
  countsForSchedule: integer("counts_for_schedule").notNull(),
  revertsId: text("reverts_id"),
  variantId: text("variant_id"),
  variantKind: text("variant_kind"),
  confidencePhase: text("confidence_phase").notNull(),
  autoGraded: integer("auto_graded").notNull(),
  holdout: integer("holdout").notNull(),
});

export const cardStates = sqliteTable("card_states", {
  ownerKey: text("owner_key").notNull(),
  cardId: text("card_id").notNull(),
  deckId: text("deck_id").notNull(),
  fsrsJson: text("fsrs_json").notNull(),
  fsrsState: text("fsrs_state").notNull(),
  stability: real("stability").notNull(),
  difficulty: real("difficulty").notNull(),
  due: integer("due").notNull(),
  reps: integer("reps").notNull(),
  lapses: integer("lapses").notNull(),
  successes: integer("successes").notNull(),
  updatedAt: integer("updated_at").notNull(),
});
