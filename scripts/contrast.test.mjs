import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { collectFailures } from "./check-contrast.mjs";

const grid = `
@theme {
  --color-paper: #fdfdfd;
  --color-card: #fdfdfd;
  --color-sunken: #f0f0f0;
  --color-ink: #0b0b0b;
  --color-muted: #4d4d4d;
  --color-accent: #0d31d9;
  --color-good: #0d31d9;
  --color-good-bg: #e0ebff;
  --color-miss: #9b120c;
  --color-miss-bg: #ffe5e0;
  --color-conf-1: #ffb0a4;
  --color-conf-2: #ff9645;
  --color-conf-3: #ffe15f;
  --color-conf-4: #8cffa7;
  --color-conf-5: #87c8ff;
  --color-on-conf: #0b0b0b;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-paper: #0f0f0f;
    --color-card: #0f0f0f;
    --color-sunken: #1c1c1c;
    --color-ink: #f5f5f5;
    --color-muted: #b3b3b3;
    --color-accent: #82c0ff;
    --color-good: #82c0ff;
    --color-good-bg: #132548;
    --color-miss: #fd8c7d;
    --color-miss-bg: #421611;
  }
}
`;

test("Grid pairs pass in light and dark", () => {
  assert.deepEqual(collectFailures(grid), []);
});

test("a dark pair under 4.5:1 fails the build", () => {
  const weak = grid.replace("--color-muted: #b3b3b3;", "--color-muted: #3a3a3a;");
  const failures = collectFailures(weak);
  assert.ok(failures.some((line) => line.startsWith("dark muted on paper")));
});

test("missing dark theme fails the build", () => {
  const lightOnly = grid.split("@media")[0] ?? grid;
  const failures = collectFailures(lightOnly);
  assert.ok(failures.some((line) => line.includes("dark")));
});

test("globals.css passes both themes", () => {
  const css = fs.readFileSync("apps/web/src/app/globals.css", "utf8");
  assert.deepEqual(collectFailures(css), []);
});
