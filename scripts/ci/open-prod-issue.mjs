import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const stepNames = ["install", "browsers", "flow", "phones"];

/** A skip is not a failure. Only the literal outcome counts. */
export function shouldFailJob(outcomes) {
  return stepNames.some((name) => outcomes[name] === "failure");
}

/** The phone project runs after the main smoke has the outcome success. */
export function shouldRunPhones(flowOutcome) {
  return flowOutcome === "success";
}

export function setupStep(outcomes) {
  if (outcomes.install === "failure") return "pnpm install";
  if (outcomes.browsers === "failure") return "playwright install";
  return "setup";
}

export function smokeReport(input) {
  if (input.setupFailed) {
    return {
      label: "prod-smoke-infra",
      title: "Production smoke setup failed",
      lines: [`${input.setupStep}: failed`],
    };
  }
  if (input.testLines.length > 0) {
    return {
      label: "prod-broken",
      title: "Production smoke failed",
      lines: input.testLines,
    };
  }
  return null;
}

export function issueNumberFromUrl(url) {
  const match = /\/issues\/(\d+)\s*$/u.exec(String(url ?? ""));
  if (!match) return null;
  return Number(match[1]);
}

export function openIssueNumber(issues) {
  if (!Array.isArray(issues)) return null;
  const found = issues.find(
    (item) => Number.isInteger(item?.number) && item.number > 0,
  );
  return found ? found.number : null;
}

export function failingLines(groups) {
  const lines = [];
  for (const group of groups) {
    if (!Array.isArray(group)) continue;
    for (const row of group) {
      if (row?.ok === false) lines.push(`${row.step}: ${row.error ?? "failed"}`);
    }
  }
  return lines;
}

function readGroups(dir) {
  if (!dir || !fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .map((name) => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")));
}

function issueBody(lines) {
  const steps =
    lines.length > 0 ? lines.join("\n") : "smoke failed before it recorded a step";
  return [
    `Production smoke failed for ${process.env.BASE_URL ?? "the deployed URL"}.`,
    "",
    "Failing step:",
    steps,
    "",
    process.env.RUN_URL ?? "",
  ].join("\n");
}

function noteMissedCommands(lines, outcomes) {
  if (outcomes.flow === "failure") lines.push("prod-smoke: failed");
  if (outcomes.phones === "failure") lines.push("phone-fit: failed");
}

function labelMeta(label) {
  if (label === "prod-smoke-infra") {
    return { color: "B45309", description: "Production smoke could not start" };
  }
  return { color: "B91C1C", description: "Production smoke failed" };
}

function ensureLabel(label) {
  const meta = labelMeta(label);
  execFileSync(
    "gh",
    [
      "label",
      "create",
      label,
      "--color",
      meta.color,
      "--description",
      meta.description,
      "--force",
    ],
    { stdio: "inherit" },
  );
}

function listOpen(label) {
  const raw = execFileSync(
    "gh",
    [
      "issue",
      "list",
      "--label",
      label,
      "--state",
      "open",
      "--json",
      "number",
      "--limit",
      "1",
    ],
    { encoding: "utf8" },
  );
  return JSON.parse(raw);
}

function publish(report) {
  const body = issueBody(report.lines);
  ensureLabel(report.label);
  const existing =
    report.label === "prod-smoke-infra"
      ? openIssueNumber(listOpen(report.label))
      : null;
  if (existing) {
    execFileSync("gh", ["issue", "comment", String(existing), "--body-file", "-"], {
      input: body,
      stdio: ["pipe", "inherit", "inherit"],
    });
    return existing;
  }
  const url = execFileSync(
    "gh",
    [
      "issue",
      "create",
      "--title",
      report.title,
      "--label",
      report.label,
      "--body",
      body,
    ],
    { encoding: "utf8" },
  ).trim();
  console.log(url);
  return issueNumberFromUrl(url);
}

function outcomesFromEnv() {
  return {
    install: process.env.INSTALL_OUTCOME,
    browsers: process.env.BROWSERS_OUTCOME,
    flow: process.env.FLOW_OUTCOME,
    phones: process.env.PHONES_OUTCOME,
  };
}

function main() {
  const outcomes = outcomesFromEnv();
  if (!shouldFailJob(outcomes)) return;
  const setupFailed = outcomes.install === "failure" || outcomes.browsers === "failure";
  const testLines = failingLines(readGroups(process.env.SMOKE_DIR));
  if (!setupFailed && testLines.length === 0) noteMissedCommands(testLines, outcomes);
  const report = smokeReport({
    setupFailed,
    setupStep: setupStep(outcomes),
    testLines,
  });
  if (!report) return;
  writeOutput("issue_number", publish(report));
}

function writeOutput(name, value) {
  if (value === undefined || value === null) return;
  const file = process.env.GITHUB_OUTPUT;
  const line = `${name}=${value}\n`;
  if (file) fs.appendFileSync(file, line);
  else console.log(line.trim());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
