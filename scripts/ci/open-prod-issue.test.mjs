import assert from "node:assert/strict";
import test from "node:test";

import {
  failingLines,
  issueNumberFromUrl,
  openIssueNumber,
  setupStep,
  shouldFailJob,
  shouldRunPhones,
  smokeReport,
} from "./open-prod-issue.mjs";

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

test("a browser install failure is infra, not a broken deploy", () => {
  const report = smokeReport({
    setupFailed: true,
    setupStep: setupStep({ install: "success", browsers: "failure" }),
    testLines: ["home: failed"],
  });
  assert.equal(report?.label, "prod-smoke-infra");
  assert.deepEqual(report?.lines, ["playwright install: failed"]);
});

test("a failed smoke step stays prod-broken", () => {
  const report = smokeReport({
    setupFailed: false,
    setupStep: "setup",
    testLines: ["api-health: status 500"],
  });
  assert.equal(report?.label, "prod-broken");
  assert.deepEqual(report?.lines, ["api-health: status 500"]);
});

test("names pnpm install when that step failed", () => {
  assert.equal(setupStep({ install: "failure", browsers: "skipped" }), "pnpm install");
});

test("given an issue URL from gh, when the smoke report is linked, then the issue number is the last path segment", () => {
  assert.equal(
    issueNumberFromUrl("https://github.com/nfc-eng/flashdeck/issues/51"),
    51,
  );
  assert.equal(issueNumberFromUrl("not a url"), null);
});

test("updates an open infra issue instead of opening another", () => {
  assert.equal(openIssueNumber([{ number: 12 }, { number: 13 }]), 12);
  assert.equal(openIssueNumber([]), null);
});

test("a passed smoke runs the phone step, and a skip is not a failure", () => {
  assert.equal(shouldRunPhones("success"), true);
  assert.equal(shouldRunPhones("failure"), false);
  assert.equal(shouldRunPhones("skipped"), false);
  assert.equal(
    shouldFailJob({
      install: "success",
      browsers: "success",
      flow: "success",
      phones: "skipped",
    }),
    false,
  );
  assert.equal(
    shouldFailJob({
      install: "success",
      browsers: "success",
      flow: "failure",
      phones: "skipped",
    }),
    true,
  );
});
