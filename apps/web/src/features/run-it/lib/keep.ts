import type { Mutant } from "./mutants";
import { runSnippet, type RunResult } from "./run-snippet";

/** Drop mutants that print the same thing as the original, including shared errors. */
export async function divergentMutants(
  source: string,
  mutants: Mutant[],
): Promise<Mutant[]> {
  const original = await runSnippet(source);
  const kept: Mutant[] = [];
  for (const mutant of mutants) {
    const result = await runSnippet(mutant.source);
    if (signature(result) !== signature(original)) kept.push(mutant);
  }
  return kept;
}

function signature(result: RunResult): string {
  return result.ok ? `ok:${result.output}` : `err:${result.error}`;
}
