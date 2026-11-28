export function skipNotice(count: number): string | null {
  if (count <= 0) return null;
  const rows = count === 1 ? "row" : "rows";
  const verb = count === 1 ? "needs" : "need";
  const pronoun = count === 1 ? "It" : "They";
  return `${count} ${rows} ${verb} a front and a back. ${pronoun} will be skipped.`;
}

export const emptyHint = "One card per line: front, back. JSON or CSV works too.";
