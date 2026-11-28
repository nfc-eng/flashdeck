import { parse } from "acorn";

export type Syntax = {
  type: string;
  start: number;
  end: number;
  operator?: string;
  left?: Syntax;
  right?: Syntax;
  argument?: Syntax;
};

/** Parse JavaScript or return null when the snippet is not a program. */
export function parseProgram(source: string): Syntax | null {
  try {
    return parse(source, { ecmaVersion: "latest", locations: false }) as Syntax;
  } catch {
    return null;
  }
}

export function walk(node: Syntax, visit: (node: Syntax) => void): void {
  visit(node);
  for (const value of Object.values(node)) visitChild(value, visit);
}

function visitChild(value: unknown, visit: (node: Syntax) => void): void {
  if (Array.isArray(value)) {
    for (const item of value) if (isSyntax(item)) walk(item, visit);
    return;
  }
  if (isSyntax(value)) walk(value, visit);
}

function isSyntax(value: unknown): value is Syntax {
  return (
    typeof value === "object" && value !== null && "type" in value && "start" in value
  );
}
