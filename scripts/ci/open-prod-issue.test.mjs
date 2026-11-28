import assert from "node:assert/strict";
import test from "node:test";

import { failingLines } from "./open-prod-issue.mjs";

test("names each failing smoke step", () => {
  const lines = failingLines([
    [
      { step: "home", ok: true },
      { step: "study", ok: false, error: "scroll 430>390" },
    ],
    [{ step: "opengraph-image", ok: false }],
  ]);
  assert.deepEqual(lines, ["study: scroll 430>390", "opengraph-image: failed"]);
});

test("ignores a file that is not a step list", () => {
  assert.deepEqual(failingLines([{ ok: false }, null]), []);
});
