import { parseCards } from "./parse-cards";

export type ImportCard = { front: string; back: string };

export type ImportIssue = { row: number; message: string };

export type ImportPreview = { cards: ImportCard[]; issues: ImportIssue[] };

const pairs = [
  ["front", "back"],
  ["term", "definition"],
  ["question", "answer"],
] as const;

/** Preview JSON, CSV, TSV, or "front - back" lines before they are saved. */
export function previewImport(text: string): ImportPreview {
  const trimmed = text.replace(/^\uFEFF/u, "").trim();
  if (!trimmed) return { cards: [], issues: [] };
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) return previewJson(trimmed);
  return previewLines(text);
}

function previewJson(text: string): ImportPreview {
  const value = readJson(text);
  if (value instanceof Error) return oneIssue("This is not valid JSON.");
  if (!Array.isArray(value)) return oneIssue("Paste a JSON array of cards.");
  const preview: ImportPreview = { cards: [], issues: [] };
  for (let index = 0; index < value.length; index += 1) {
    pushRow(preview, value[index], index + 1);
  }
  return preview;
}

function previewLines(text: string): ImportPreview {
  const parsed = parseCards(text);
  const cards = parsed.cards.map((card) => ({
    front: card.term,
    back: card.definition,
  }));
  return {
    cards: dropHeader(cards),
    issues: parsed.skipped.map((row) => ({
      row: lineOf(text, row.raw),
      message: lineMessage(row.reason),
    })),
  };
}

function dropHeader(cards: ImportCard[]): ImportCard[] {
  const first = cards[0];
  if (!first || !headerPair(first.front, first.back)) return cards;
  return cards.slice(1);
}

function headerPair(front: string, back: string): boolean {
  const left = front.trim().toLowerCase();
  const right = back.trim().toLowerCase();
  return pairs.some((pair) => pair[0] === left && pair[1] === right);
}

function pushRow(preview: ImportPreview, row: unknown, line: number): void {
  const card = cardFrom(row);
  if (card) preview.cards.push(card);
  else preview.issues.push({ row: line, message: rowIssue(row) });
}

function cardFrom(row: unknown): ImportCard | null {
  const record = asRecord(row);
  const keys = record ? chosenKeys(record) : null;
  if (!record || !keys) return null;
  const front = textOf(record[keys[0]]);
  const back = textOf(record[keys[1]]);
  if (!front || !back) return null;
  return { front, back };
}

function rowIssue(row: unknown): string {
  const record = asRecord(row);
  const keys = record ? chosenKeys(record) : null;
  if (!record || !keys) {
    return record ? "Needs a front and a back." : "This row is not a card.";
  }
  if (!textOf(record[keys[0]])) return "Needs a front.";
  return "Needs a back.";
}

function chosenKeys(record: Record<string, unknown>): readonly [string, string] | null {
  return pairs.find((pair) => pair[0] in record || pair[1] in record) ?? null;
}

function lineMessage(reason: string): string {
  if (reason.includes("under it")) return "This line has no back under it.";
  return "This line needs a front and a back.";
}

function lineOf(text: string, raw: string): number {
  const found = text.split(/\r?\n/u).findIndex((line) => line.trim() === raw);
  return found === -1 ? 1 : found + 1;
}

function oneIssue(message: string): ImportPreview {
  return { cards: [], issues: [{ row: 1, message }] };
}

function readJson(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return new Error("bad json");
  }
}

function asRecord(row: unknown): Record<string, unknown> | null {
  if (!row || typeof row !== "object" || Array.isArray(row)) return null;
  return row as Record<string, unknown>;
}

function textOf(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}
