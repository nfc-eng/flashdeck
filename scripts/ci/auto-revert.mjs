import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

import { commitIsOnMain } from "./should-prod-smoke.mjs";

const off = new Set(["0", "false", "off", "no"]);

/** Empty or any value other than off keeps the revert pull request enabled. */
export function allowsRevert(value) {
  const text = String(value ?? "")
    .trim()
    .toLowerCase();
  if (text === "") return true;
  return !off.has(text);
}

/** Git labels a revert commit with a subject that starts with "Revert". */
export function isRevertSubject(subject) {
  return /^revert\b/iu.test(String(subject ?? "").trim());
}

export function revertBranch(sha) {
  return `revert/${String(sha).slice(0, 7)}`;
}

export function revertPlan(input) {
  if (!allowsRevert(input.autoRevert)) return skip("AUTO_REVERT is off");
  if (input.eventName !== "status") return skip("only a Vercel status opens a revert");
  if (!input.onMain) return skip("commit is not on main");
  if (input.setupFailed) return skip("setup failure does not open a revert");
  if (!input.testFailed) return skip("smoke passed");
  if (!input.sha) return skip("no commit sha");
  if (isRevertSubject(input.subject)) return skip("commit is already a revert");
  if (input.branchExists) return skip("revert branch already exists");
  return { revert: true, sha: input.sha };
}

function skip(reason) {
  return { revert: false, reason };
}

function git(args, encoding) {
  return execFileSync("git", args, encoding ? { encoding } : { stdio: "ignore" });
}

function subjectOf(sha) {
  return git(["log", "-1", "--format=%s", sha], "utf8").trim();
}

function branchExists(branch) {
  try {
    git(["ls-remote", "--exit-code", "--heads", "origin", branch]);
    return true;
  } catch {
    return false;
  }
}

function planFromEnv() {
  const sha = process.env.COMMIT_SHA ?? "";
  const eventName = process.env.EVENT_NAME ?? "";
  const onMain = eventName === "status" && sha ? commitIsOnMain(sha) : false;
  return revertPlan({
    autoRevert: process.env.AUTO_REVERT,
    eventName,
    onMain,
    setupFailed: process.env.SETUP_FAILED === "true",
    testFailed: process.env.TEST_FAILED === "true",
    sha,
    subject: onMain ? subjectOf(sha) : "",
    branchExists: sha ? branchExists(revertBranch(sha)) : false,
  });
}

function prBody(sha) {
  return [
    `Production smoke failed for \`${sha}\`.`,
    "",
    "This pull request reverts that commit. Merge it yourself if the deploy should come down.",
    "",
    process.env.RUN_URL ?? "",
  ].join("\n");
}

function openRevert(sha) {
  const branch = revertBranch(sha);
  const subject = subjectOf(sha);
  git([
    "config",
    "user.email",
    "41898282+github-actions[bot]@users.noreply.github.com",
  ]);
  git(["config", "user.name", "github-actions[bot]"]);
  git(["reset", "--hard", "origin/main"]);
  git(["checkout", "-B", branch]);
  git(["revert", "--no-edit", sha]);
  git(["push", "-u", "origin", `HEAD:refs/heads/${branch}`]);
  const url = gh([
    "pr",
    "create",
    "--base",
    "main",
    "--head",
    branch,
    "--title",
    `Revert "${subject}"`.slice(0, 240),
    "--label",
    "prod-broken",
    "--body",
    prBody(sha),
  ]);
  console.log(url);
  const issue = process.env.ISSUE_NUMBER;
  if (!issue) return;
  gh(["issue", "comment", issue, "--body", `Revert pull request: ${url}`]);
}

function gh(args) {
  return execFileSync("gh", args, { encoding: "utf8" }).trim();
}

function main() {
  const plan = planFromEnv();
  if (!plan.revert) {
    console.log(`skip revert: ${plan.reason}`);
    return;
  }
  openRevert(plan.sha);
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) main();
