/** Split one CSV row on the first unquoted comma. */
export function splitCsvRow(row: string): { term: string; definition: string } | null {
  let quoted = false;
  for (let index = 0; index < row.length; index += 1) {
    const char = row[index];
    if (char === '"') {
      quoted = !quoted;
      continue;
    }
    if (char === "," && !quoted) return pair(row.slice(0, index), row.slice(index + 1));
  }
  return null;
}

function pair(
  left: string,
  right: string,
): { term: string; definition: string } | null {
  const term = unwrap(left);
  const definition = unwrap(right);
  if (!term || !definition) return null;
  return { term, definition };
}

function unwrap(value: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed.slice(1, -1).replaceAll('""', '"').trim();
  }
  return trimmed;
}
