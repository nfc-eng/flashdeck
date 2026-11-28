import { integerType } from "./types";

export function deckSql(dialect: "sqlite" | "pg"): string[] {
  const int = integerType(dialect);
  return [
    `create table if not exists decks (
      id text primary key,
      owner_user_id text,
      owner_device_id text,
      title text not null,
      visibility text not null default 'private',
      prompts_enabled integer not null default 1,
      created_at ${int} not null,
      updated_at ${int} not null
    )`,
    `create table if not exists cards (
      id text primary key,
      deck_id text not null,
      card_type text not null default 'basic',
      term text not null,
      definition text not null,
      snippet text,
      language text,
      position integer not null,
      flagged integer not null default 0,
      created_at ${int} not null,
      updated_at ${int} not null
    )`,
    `create table if not exists card_variants (
      id text primary key,
      card_id text not null,
      kind text not null,
      payload text not null,
      created_at ${int} not null
    )`,
    `create table if not exists share_links (
      id text primary key,
      deck_id text not null,
      code text not null unique,
      created_at ${int} not null,
      revoked_at ${int},
      open_count integer not null default 0
    )`,
  ];
}
