import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

test("given two statuses for one commit, when prod-smoke starts, then they share a group and the running job is not cancelled", () => {
  const text = fs.readFileSync(".github/workflows/prod-smoke.yml", "utf8");
  assert.match(
    text,
    /group: prod-smoke-\$\{\{ github\.event\.sha \|\| github\.sha \}\}/u,
  );
  assert.match(text, /cancel-in-progress: false/u);
});
