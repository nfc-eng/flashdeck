import { integerType } from "./types";

export function identitySql(dialect: "sqlite" | "pg"): string[] {
  const int = integerType(dialect);
  return [
    `create table if not exists users (
      id text primary key,
      email text not null unique,
      display_name text not null default '',
      plan text not null default 'free',
      created_at ${int} not null
    )`,
    `create table if not exists sessions (
      id text primary key,
      user_id text not null,
      expires_at ${int} not null
    )`,
    `create table if not exists magic_links (
      id text primary key,
      email text not null,
      token_hash text not null,
      expires_at ${int} not null,
      used_at ${int}
    )`,
    `create table if not exists settings (
      user_id text primary key,
      desired_retention ${dialect === "pg" ? "double precision" : "real"} not null default 0.9,
      new_per_day integer not null default 20,
      reviews_per_day integer not null default 100,
      round_size integer not null default 15,
      show_intervals integer not null default 1,
      haptics integer not null default 1,
      handedness text not null default 'right',
      prompts_enabled integer not null default 1,
      auto_confirm integer not null default 0,
      auto_confirm_ms integer not null default 1500,
      graduate_after integer not null default 2
    )`,
  ];
}
