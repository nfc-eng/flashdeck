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
  for (const statement of statements) await run(db, sql.raw(statement));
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

function sqliteFile(url: string | undefined): string {
  if (!url || url === "file::memory:" || url === ":memory:") return ":memory:";
  return url.startsWith("file:") ? url.slice("file:".length) : url;
}
