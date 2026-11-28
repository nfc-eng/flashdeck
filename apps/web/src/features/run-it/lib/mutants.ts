import { parseProgram, walk, type Syntax } from "./syntax";

const flipped: Record<string, string> = {
  "==": "!=",
  "===": "!==",
  "!=": "==",
  "!==": "===",
  "<": ">",
  ">": "<",
  "<=": ">=",
  ">=": "<=",
};

export type Mutant = { source: string; note: string };

/** Rule-based edits. Callers keep a mutant only when its output changes. */
export function mutateSource(source: string): Mutant[] {
  const program = parseProgram(source);
  if (!program) return [];
  const found: Mutant[] = [];
  walk(program, (node) => {
    found.push(...editsFor(source, node));
  });
  return unique(found).slice(0, 8);
}

function editsFor(source: string, node: Syntax): Mutant[] {
  if (node.type === "BinaryExpression" && node.operator)
    return binaryEdits(source, node);
  if (node.type === "LogicalExpression" && node.operator)
    return logicalEdits(source, node);
  if (node.type === "AwaitExpression" && node.argument)
    return [dropAwait(source, node)];
  return [];
}

function binaryEdits(source: string, node: Syntax): Mutant[] {
  const edits: Mutant[] = [];
  const next = node.operator ? flipped[node.operator] : undefined;
  const at = operatorAt(source, node);
  if (next && at)
    edits.push(replace(source, at, next, `flipped ${node.operator} to ${next}`));
  if ((node.operator === "<" || node.operator === "<=") && node.right) {
    edits.push(
      replace(
        source,
        { start: node.right.end, end: node.right.end },
        " - 1",
        "off-by-one bound",
      ),
    );
  }
  return edits;
}

function logicalEdits(source: string, node: Syntax): Mutant[] {
  const next = node.operator === "&&" ? "||" : node.operator === "||" ? "&&" : null;
  const at = operatorAt(source, node);
  if (!next || !at) return [];
  return [replace(source, at, next, `swapped ${node.operator} for ${next}`)];
}

function dropAwait(source: string, node: Syntax): Mutant {
  const argument = node.argument as Syntax;
  return replace(
    source,
    { start: node.start, end: argument.start },
    "",
    "dropped await",
  );
}

function operatorAt(
  source: string,
  node: Syntax,
): { start: number; end: number } | null {
  if (!node.left || !node.right || !node.operator) return null;
  const start = source.indexOf(node.operator, node.left.end);
  if (start < 0 || start > node.right.start) return null;
  return { start, end: start + node.operator.length };
}

function replace(
  source: string,
  span: { start: number; end: number },
  text: string,
  note: string,
): Mutant {
  return { source: source.slice(0, span.start) + text + source.slice(span.end), note };
}

function unique(mutants: Mutant[]): Mutant[] {
  const seen = new Set<string>();
  return mutants.filter((mutant) => {
    if (seen.has(mutant.source)) return false;
    seen.add(mutant.source);
    return true;
  });
}
