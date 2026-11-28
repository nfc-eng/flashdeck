import { getTableColumns, type Table } from "drizzle-orm";

import {
  cards as pgCards,
  cardStates as pgStates,
  cardVariants as pgVariants,
  decks as pgDecks,
  reviewLogs as pgLogs,
  users as pgUsers,
} from "./pg";
import {
  cards as sqliteCards,
  cardStates as sqliteStates,
  cardVariants as sqliteVariants,
  decks as sqliteDecks,
  reviewLogs as sqliteLogs,
  users as sqliteUsers,
} from "./sqlite";

type TableName =
  "cards" | "cardStates" | "cardVariants" | "reviewLogs" | "decks" | "users";

/** Column names shared by the SQLite and Postgres Drizzle tables. */
export function columnNames(table: TableName): string[] {
  return names(sqliteTable(table));
}

export function pgColumnNames(table: TableName): string[] {
  return names(pgTable(table));
}

function names(table: Table): string[] {
  return Object.values(getTableColumns(table)).map((column) => column.name);
}

function sqliteTable(table: TableName): Table {
  if (table === "users") return sqliteUsers;
  if (table === "decks") return sqliteDecks;
  if (table === "cards") return sqliteCards;
  if (table === "cardVariants") return sqliteVariants;
  if (table === "cardStates") return sqliteStates;
  return sqliteLogs;
}

function pgTable(table: TableName): Table {
  if (table === "users") return pgUsers;
  if (table === "decks") return pgDecks;
  if (table === "cards") return pgCards;
  if (table === "cardVariants") return pgVariants;
  if (table === "cardStates") return pgStates;
  return pgLogs;
}
