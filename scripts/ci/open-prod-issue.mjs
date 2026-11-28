import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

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

function noteMissedCommands(lines) {
  if (process.env.FLOW_FAILED === "true") lines.push("prod-smoke: failed");
  if (process.env.PHONES_FAILED === "true") lines.push("phone-fit: failed");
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
    return;
  }
  execFileSync(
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
    { stdio: "inherit" },
  );
}

function main() {
  const setupFailed = process.env.SETUP_FAILED === "true";
  const testLines = failingLines(readGroups(process.env.SMOKE_DIR));
  if (!setupFailed && testLines.length === 0) noteMissedCommands(testLines);
  const report = smokeReport({
    setupFailed,
    setupStep:
      process.env.SETUP_STEP ||
      setupStep({
        install: process.env.INSTALL_OUTCOME,
        browsers: process.env.BROWSERS_OUTCOME,
      }),
    testLines,
  });
  if (!report) return;
  publish(report);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
