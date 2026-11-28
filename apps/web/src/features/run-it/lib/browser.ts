import { TIME_LIMIT_MS } from "./limits";
import type { RunResult } from "./run-snippet";

/** Browser-only runner. QuickJS stays inside a worker with no page DOM. */
export function runInBrowser(code: string): Promise<RunResult> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL("../worker/sandbox.worker.ts", import.meta.url));
    const timer = setTimeout(() => {
      worker.terminate();
      resolve({ ok: false, error: "Timed out." });
    }, TIME_LIMIT_MS);
    worker.addEventListener("message", (event: MessageEvent<RunResult>) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(event.data);
    });
    worker.postMessage({ code });
  });
}
