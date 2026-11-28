import { runSnippet } from "../lib/run-snippet";

self.addEventListener("message", (event: MessageEvent<{ code: string }>) => {
  void runSnippet(event.data.code).then((result) => {
    self.postMessage(result);
  });
});
