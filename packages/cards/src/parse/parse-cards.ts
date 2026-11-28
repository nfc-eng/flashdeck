import { splitCsvRow } from "./csv";
import { detectRowSeparator, detectSeparator } from "./detect";

export type ParsedCard = { term: string; definition: string };

export type SkippedRow = { raw: string; reason: string };

export type ParseOptions = { termSep?: string; rowSep?: string };

/** Parse a paste into cards. Skipped rows keep the raw text and a reason. */
export function parseCards(
  text: string,
  options: ParseOptions = {},
): {
  cards: ParsedCard[];
  skipped: SkippedRow[];
} {
  const rows = splitRows(text, options.rowSep ?? null);
  if (rows.length === 0) return { cards: [], skipped: [] };
  const separator = options.termSep ?? detectSeparator(rows);
  if (!separator) return pairLines(rows);
  return splitRowsOn(rows, separator);
}

function splitRows(text: string, rowSep: string | null): string[] {
  const separator = rowSep ?? detectRowSeparator(text);
  return text
    .split(separator)
    .map((row) => row.trim())
    .filter((row) => row.length > 0);
}

function splitRowsOn(
  rows: string[],
  separator: string,
): {
  cards: ParsedCard[];
  skipped: SkippedRow[];
} {
  const cards: ParsedCard[] = [];
  const skipped: SkippedRow[] = [];
  for (const row of rows) {
    const parsed = separator === "," ? splitCsvRow(row) : splitOnce(row, separator);
    if (parsed) cards.push(parsed);
    else skipped.push({ raw: row, reason: "No term and definition on this row." });
  }
  return { cards, skipped };
}

function splitOnce(row: string, separator: string): ParsedCard | null {
  const index = row.indexOf(separator);
  if (index <= 0) return null;
  const term = row.slice(0, index).trim();
  const definition = row.slice(index + separator.length).trim();
  if (!term || !definition) return null;
  return { term, definition };
}

function pairLines(rows: string[]): { cards: ParsedCard[]; skipped: SkippedRow[] } {
  const cards: ParsedCard[] = [];
  const skipped: SkippedRow[] = [];
  for (let index = 0; index < rows.length; index += 2) {
    const term = rows[index];
    const definition = rows[index + 1];
    if (term && definition) cards.push({ term, definition });
    else if (term)
      skipped.push({ raw: term, reason: "This line has no definition under it." });
  }
  return { cards, skipped };
}
