import assert from "node:assert/strict";
import test from "node:test";

import { commitIsOnMain, shouldSmoke } from "./should-prod-smoke.mjs";

const completed = {
  context: "Vercel",
  state: "success",
  description: "Deployment has completed",
  sha: "abc",
};

test("smokes a finished Vercel deploy whose commit is on main", () => {
  assert.equal(
    shouldSmoke({ eventName: "status", event: completed, onMain: true }),
    true,
  );
});

test("skips a finished preview deploy that is not on main", () => {
  assert.equal(
    shouldSmoke({ eventName: "status", event: completed, onMain: false }),
    false,
  );
});

test("skips a successful status that did not deploy", () => {
  assert.equal(
    shouldSmoke({
      eventName: "status",
      event: { ...completed, description: "Skipped - Not affected" },
      onMain: true,
    }),
    false,
  );
});

test("skips pending and non-Vercel statuses", () => {
  assert.equal(
    shouldSmoke({
      eventName: "status",
      event: { ...completed, state: "pending" },
      onMain: true,
    }),
    false,
  );
  assert.equal(
    shouldSmoke({
      eventName: "status",
      event: { ...completed, context: "ci" },
      onMain: true,
    }),
    false,
  );
});

test("a manual run does not wait for a Vercel status", () => {
  assert.equal(
    shouldSmoke({ eventName: "workflow_dispatch", event: {}, onMain: false }),
    true,
  );
});

test("treats a missing commit as not on main", () => {
  let called = false;
  assert.equal(
    commitIsOnMain("", () => {
      called = true;
    }),
    false,
  );
  assert.equal(called, false);
});

test("uses git to decide that a commit is on main", () => {
  assert.equal(
    commitIsOnMain("abc", () => null),
    true,
  );
  assert.equal(
    commitIsOnMain("abc", () => {
      throw new Error("not an ancestor");
    }),
    false,
  );
});
