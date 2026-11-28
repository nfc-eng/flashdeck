import { getQuickJS } from "quickjs-emscripten";

import { capOutput, SNIPPET_LIMIT, TIME_LIMIT_MS } from "./limits";
import { wrapSnippet } from "./wrap";

export type RunResult = { ok: true; output: string } | { ok: false; error: string };

/** Execute JavaScript in QuickJS. The interrupt handler enforces the time limit. */
export async function runSnippet(
  snippet: string,
  limitMs: number = TIME_LIMIT_MS,
): Promise<RunResult> {
  if (snippet.length > SNIPPET_LIMIT)
    return { ok: false, error: "Snippet is too long." };
  const QuickJS = await getQuickJS();
  const runtime = QuickJS.newRuntime();
  const deadline = Date.now() + limitMs;
  runtime.setInterruptHandler(() => Date.now() > deadline);
  const context = runtime.newContext();
  try {
    const evaluated = context.evalCode(wrapSnippet(snippet));
    if (evaluated.error) {
      const dumped = context.dump(evaluated.error) as { message?: string };
      evaluated.error.dispose();
      return { ok: false, error: dumped.message ?? "Error" };
    }
    const dumped = context.dump(evaluated.value);
    evaluated.value.dispose();
    return { ok: true, output: capOutput(typeof dumped === "string" ? dumped : "") };
  } finally {
    context.dispose();
    runtime.dispose();
  }
}
