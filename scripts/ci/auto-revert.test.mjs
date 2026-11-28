import assert from "node:assert/strict";
import test from "node:test";

import {
  compareLink,
  isRevertSubject,
  prCreateRefusal,
  revertBranch,
  revertComment,
  revertPlan,
} from "./auto-revert.mjs";

const deployed = {
  autoRevert: "",
  eventName: "status",
  onMain: true,
  setupFailed: false,
  testFailed: true,
  sha: "abc1234def5678",
  subject: "Share the review limit across server instances. (#54)",
  branchExists: false,
};

test("given a failed production smoke on main, when the squash commit is not a revert, then the plan reverts that commit", () => {
  const plan = revertPlan(deployed);
  assert.equal(plan.revert, true);
  assert.equal(plan.sha, deployed.sha);
  assert.equal(revertBranch(deployed.sha), "revert/abc1234");
});

test("given AUTO_REVERT is off, when production tests fail, then the plan skips", () => {
  for (const autoRevert of ["off", "false", "0", "no", " OFF "]) {
    const plan = revertPlan({ ...deployed, autoRevert });
    assert.equal(plan.revert, false);
    assert.match(plan.reason, /AUTO_REVERT/u);
  }
});

test("given AUTO_REVERT is unset or on, when production tests fail, then the plan reverts", () => {
  for (const autoRevert of [undefined, "", "on", "true", "1"]) {
    assert.equal(revertPlan({ ...deployed, autoRevert }).revert, true);
  }
});

test("given the browser install failed, when AUTO_REVERT is on, then the plan skips", () => {
  const plan = revertPlan({ ...deployed, setupFailed: true, testFailed: false });
  assert.equal(plan.revert, false);
  assert.match(plan.reason, /setup/u);
});

test("given the phone check failed after the main smoke passed, when the commit is on main, then the plan reverts that commit", () => {
  const plan = revertPlan(deployed);
  assert.equal(plan.revert, true);
  assert.equal(plan.sha, "abc1234def5678");
});

test("given the commit subject is a revert, when production tests fail, then the plan skips", () => {
  assert.equal(isRevertSubject('Revert "Keep undo" (#53)'), true);
  assert.equal(isRevertSubject("revert: phone smoke"), true);
  assert.equal(isRevertSubject("Keep undo after a locked answer"), false);
  const plan = revertPlan({
    ...deployed,
    subject: 'Revert "Share the review limit" (#54)',
  });
  assert.equal(plan.revert, false);
  assert.match(plan.reason, /revert/u);
});

test("given a preview commit that is not on main, when production tests fail, then the plan skips", () => {
  const plan = revertPlan({ ...deployed, onMain: false });
  assert.equal(plan.revert, false);
  assert.match(plan.reason, /main/u);
});

test("given a manual smoke run, when the tests fail, then the plan skips", () => {
  const plan = revertPlan({ ...deployed, eventName: "workflow_dispatch" });
  assert.equal(plan.revert, false);
  assert.match(plan.reason, /status/u);
});

test("given the smoke passed, when AUTO_REVERT is on, then the plan skips", () => {
  const plan = revertPlan({ ...deployed, testFailed: false });
  assert.equal(plan.revert, false);
});

test("given Actions cannot open a pull request, when the revert branch is already pushed, then the issue gets the compare link and the step does not fail", () => {
  const error =
    "GraphQL: GitHub Actions is not permitted to create or approve pull requests";
  assert.equal(prCreateRefusal(error), true);
  const comment = revertComment({
    prUrl: "",
    error,
    repo: "nfc-eng/flashdeck",
    sha: "2a908efabc",
  });
  assert.equal(comment.fail, false);
  assert.equal(
    comment.body,
    `Open the revert: ${compareLink("nfc-eng/flashdeck", "2a908efabc")}`,
  );
});

test("given gh returns a pull request url, when the revert is published, then the comment links that pull request", () => {
  const comment = revertComment({
    prUrl: "https://github.com/nfc-eng/flashdeck/pull/62",
    error: "",
    repo: "nfc-eng/flashdeck",
    sha: "2a908efabc",
  });
  assert.equal(comment.fail, false);
  assert.equal(
    comment.body,
    "Revert pull request: https://github.com/nfc-eng/flashdeck/pull/62",
  );
});

test("given gh fails for another reason, when the revert is published, then the step fails", () => {
  const comment = revertComment({
    prUrl: "",
    error: "network down",
    repo: "nfc-eng/flashdeck",
    sha: "2a908efabc",
  });
  assert.equal(comment.fail, true);
});

test("given a revert branch for that commit already exists, when tests fail, then the plan skips", () => {
  const plan = revertPlan({ ...deployed, branchExists: true });
  assert.equal(plan.revert, false);
  assert.match(plan.reason, /already/u);
});
