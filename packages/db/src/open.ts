import fs from "node:fs";
import path from "node:path";

import Database from "better-sqlite3";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import {
  drizzle as drizzleSqlite,
  type BetterSQLite3Database,
} from "drizzle-orm/better-sqlite3";
import { sql, type SQL } from "drizzle-orm";
import { Pool } from "pg";

import { deckSql } from "./sql/decks";
import { identitySql } from "./sql/identity";
import { reviewSql } from "./sql/reviews";

export type AppDatabase =
  | { kind: "sqlite"; sqlite: BetterSQLite3Database }
  | { kind: "pg"; pg: NodePgDatabase; pool: Pool };

export function openDatabase(url = process.env.DATABASE_URL): AppDatabase {
  if (url && (url.startsWith("postgres://") || url.startsWith("postgresql://"))) {
    const pool = new Pool({ connectionString: url, max: 4 });
    return { kind: "pg", pg: drizzlePg(pool), pool };
  }
  const file = sqliteFile(url);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  return { kind: "sqlite", sqlite: drizzleSqlite(sqlite) };
}

export async function migrate(db: AppDatabase): Promise<void> {
  const dialect = db.kind === "pg" ? "pg" : "sqlite";
  const statements = [
    ...identitySql(dialect),
    ...deckSql(dialect),
    ...reviewSql(dialect),
  ];
  for (const statement of statements) await runLoose(db, statement);
  await addReviewColumns(db, dialect);
  await rebuildCardStates(db, dialect);
}

export async function run(db: AppDatabase, query: SQL): Promise<void> {
  if (db.kind === "sqlite") {
    db.sqlite.run(query);
    return;
  }
  await db.pg.execute(query);
}

export async function many<T extends Record<string, unknown>>(
  db: AppDatabase,
  query: SQL,
): Promise<T[]> {
  if (db.kind === "sqlite") return db.sqlite.all(query) as T[];
  const result = await db.pg.execute(query);
  return result.rows as T[];
}

async function addReviewColumns(
  db: AppDatabase,
  dialect: "sqlite" | "pg",
): Promise<void> {
  const real = dialect === "pg" ? "double precision" : "real";
  const int = dialect === "pg" ? "bigint" : "integer";
  const columns = [
    `stability_after ${real}`,
    `difficulty_after ${real}`,
    `due_after ${int}`,
    `state_after text`,
  ];
  for (const column of columns) {
    await addColumn(db, `alter table review_logs add column ${column}`);
  }
}

async function addColumn(db: AppDatabase, statement: string): Promise<void> {
  await runLoose(db, statement);
}

async function runLoose(db: AppDatabase, statement: string): Promise<void> {
  try {
    await run(db, sql.raw(statement));
  } catch (error) {
    if (!duplicateColumn(error)) throw error;
  }
}

async function rebuildCardStates(
  db: AppDatabase,
  dialect: "sqlite" | "pg",
): Promise<void> {
  if (await hasFsrsState(db, dialect)) return;
  await run(db, sql.raw("drop table if exists card_states"));
  const create = reviewSql(dialect)[1];
  if (create) await run(db, sql.raw(create));
}

async function hasFsrsState(
  db: AppDatabase,
  dialect: "sqlite" | "pg",
): Promise<boolean> {
  if (dialect === "sqlite") {
    const rows = await many<{ name: string }>(
      db,
      sql`select name from pragma_table_info('card_states')`,
    );
    return rows.length === 0 || rows.some((row) => row.name === "fsrs_state");
  }
  const rows = await many<{ column_name: string }>(
    db,
    sql`select column_name from information_schema.columns where table_name = 'card_states'`,
  );
  return rows.length === 0 || rows.some((row) => row.column_name === "fsrs_state");
}

function duplicateColumn(error: unknown): boolean {
  const message = errorText(error);
  return /duplicate column|already exists|pg_type_typname|duplicate key/iu.test(
    message,
  );
}

function errorText(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const cause = error.cause === undefined ? "" : errorText(error.cause);
  return `${error.message} ${cause}`;
}

function sqliteFile(url: string | undefined): string {
  if (!url || url === "file::memory:" || url === ":memory:") return ":memory:";
  return url.startsWith("file:") ? url.slice("file:".length) : url;
}
