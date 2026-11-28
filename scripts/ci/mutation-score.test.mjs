import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { breakThreshold } from "./mutation-score.mjs";

test("given a mutation score, when the break threshold is set, then it sits five points under that score", () => {
  assert.equal(breakThreshold(80), 75);
  assert.equal(breakThreshold(82.4), 77.4);
  assert.equal(breakThreshold(3), 0);
});

test("given the score recorded in ops, when Stryker reads its break threshold, then the config is five points lower", () => {
  const ops = fs.readFileSync("docs/ops.md", "utf8");
  const config = JSON.parse(fs.readFileSync("stryker.config.json", "utf8"));
  const recorded =
    /mutation score on the scheduler and the card parser is ([\d.]+)%/u.exec(ops);
  assert.ok(recorded);
  const baseline = Number(recorded[1]);
  assert.equal(config.thresholds.break, breakThreshold(baseline));
});
