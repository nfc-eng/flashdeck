# ADR 0002: SQLite and Postgres through one Drizzle schema

Status: accepted

## Context

Self-hosting has to be one container and one volume. The hosted tier runs on Vercel, where SQLite on the local disk does not survive. Two hand-written SQL dialects will drift.

## Decision

One Drizzle schema, two drivers. `better-sqlite3` when `DATABASE_URL` is a file. `pg` when it is a Postgres URL. Column names are the same on both, and CI runs the test suite against both. Migrations are `create table if not exists` plus `alter table` for columns added after the first boot. A `card_states` table from the pre-release shape is rebuilt if `fsrs_state` is missing, because that table was never written by the first cut.

## Consequences

A query has to be SQL that both engines accept. Bigint columns come back from Postgres as strings, so the repository coerces them to numbers before the scheduler sees them. The Docker image stores the SQLite file at `/data/flashdeck.db`.
