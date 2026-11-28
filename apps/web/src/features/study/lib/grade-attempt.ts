/** Compare a typed or chosen answer with the sandbox or card text. */
export function gradeAttempt(expected: string, given: string): "left" | "right" {
  return normalize(expected) === normalize(given) ? "right" : "left";
}

function normalize(value: string): string {
  return value.trim().replaceAll("\r\n", "\n");
}
