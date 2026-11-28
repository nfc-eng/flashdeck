export const SNIPPET_LIMIT = 4000;
export const OUTPUT_LIMIT = 2000;
export const TIME_LIMIT_MS = 1000;

export function capOutput(value: string): string {
  if (value.length <= OUTPUT_LIMIT) return value;
  return `${value.slice(0, OUTPUT_LIMIT)}\n…`;
}
