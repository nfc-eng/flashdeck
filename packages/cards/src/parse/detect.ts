const separators = ["\t", " - ", " – ", ": ", ","] as const;

/** Pick the delimiter that shows up on the most lines. Tab wins ties. */
export function detectSeparator(lines: string[]): string | null {
  let best: string | null = null;
  let bestCount = 0;
  for (const separator of separators) {
    const count = lines.filter((line) => line.includes(separator)).length;
    if (count > bestCount) {
      best = separator;
      bestCount = count;
    }
  }
  return best;
}

/** Newline, unless semicolons clearly separate rows. */
export function detectRowSeparator(text: string): string {
  const newlines = text.split("\n").length;
  const semis = text.split(";").length;
  if (semis > newlines && semis > 2) return ";";
  return "\n";
}
