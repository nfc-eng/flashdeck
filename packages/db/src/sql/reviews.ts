import { integerType, realType } from "./types";

export function reviewSql(dialect: "sqlite" | "pg"): string[] {
  const int = integerType(dialect);
  const real = realType(dialect);
  return [
    `create table if not exists review_logs (
      id text primary key,
      client_event_id text not null,
      card_id text not null,
      deck_id text not null,
      user_id text,
      device_id text,
      reviewed_at ${int} not null,
      swipe text not null,
      confidence integer not null,
      grade integer not null,
      mode text not null,
      elapsed_ms integer not null,
      stability_before ${real},
      difficulty_before ${real},
      due_before ${int},
      retrievability ${real},
      state_before text,
      counts_for_schedule integer not null default 1,
      reverts_id text,
      variant_id text,
      variant_kind text,
      confidence_phase text not null,
      auto_graded integer not null default 0,
      holdout integer not null default 0,
      unique (device_id, client_event_id)
    )`,
    `create table if not exists card_states (
      user_id text not null,
      card_id text not null,
      deck_id text not null,
      fsrs_json text not null,
      successes integer not null default 0,
      updated_at ${int} not null,
      primary key (user_id, card_id)
    )`,
    `create table if not exists reports (
      id text primary key,
      share_code text not null,
      reason text not null,
      created_at ${int} not null
    )`,
  ];
}
