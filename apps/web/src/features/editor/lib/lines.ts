export function skippedLine(paste: string, raw: string): number {
  const index = paste.split("\n").findIndex((line) => line.trim() === raw);
  return index < 0 ? 1 : index + 1;
}

export function readyLabel(count: number): string {
  return count === 1 ? "1 card ready" : `${count} cards ready`;
}
