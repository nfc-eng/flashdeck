import assert from "node:assert/strict";
import test from "node:test";

import { changedLines, isExempt, parseNumstat } from "./pr-size.ts";

test("counts added and removed lines", () => {
  const rows = parseNumstat(
    "10\t2\tapps/web/src/app/page.tsx\n3\t0\tpackages/srs/src/index.ts\n",
  );
  assert.equal(changedLines(rows), 15);
});

test("skips lockfiles, snapshots, and images", () => {
  const rows = parseNumstat(
    [
      "400\t0\tpnpm-lock.yaml",
      "4\t0\tapps/web/e2e/__snapshots__/home.spec.ts.snap",
      "-\t-\tapps/web/public/icon.png",
      "2\t1\tdocs/ops.md",
      "1\t0\tassets/mark.svg",
    ].join("\n"),
  );
  assert.equal(isExempt("pnpm-lock.yaml"), true);
  assert.equal(isExempt("docs/ops.md"), false);
  assert.equal(changedLines(rows), 3);
});

test("treats a binary numstat dash as zero lines", () => {
  assert.equal(changedLines(parseNumstat("-\t-\tnotes.bin")), 0);
});
