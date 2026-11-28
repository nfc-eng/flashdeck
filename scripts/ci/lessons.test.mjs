import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const lessons = [
  {
    heading: "Stacked pull requests",
    detail: "Merging stacked PRs via this endpoint is not supported",
  },
  {
    heading: "Production deploy signal",
    detail: "commit status",
  },
  {
    heading: "Browser install",
    detail: "Playwright 1.57",
  },
  {
    heading: "Undo after a locked answer",
    detail: "pick-one",
  },
  {
    heading: "Tests that copy the screen",
    detail: "count()",
  },
];

test("given the release notes from 28 November, when a reader opens lessons.md, then each lesson says what happened, why, and the rule", () => {
  const text = fs.readFileSync("lessons.md", "utf8");
  for (const lesson of lessons) {
    const section = sectionFor(text, lesson.heading);
    assert.match(section, /What happened/u);
    assert.match(section, /^Why$/mu);
    assert.match(section, /^Rule$/mu);
    assert.match(section, new RegExp(escapeRegExp(lesson.detail), "u"));
  }
  assert.match(text, /Playwright 1\.65/u);
  assert.match(text, /continue-on-error/u);
  assert.match(text, /Undo stayed disabled/u);
});

function sectionFor(text, heading) {
  const parts = text.split(/^## /mu);
  const found = parts.find((part) => part.startsWith(heading));
  assert.ok(found, `missing section ${heading}`);
  return found;
}

function escapeRegExp(value) {
  return value.replaceAll(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}
