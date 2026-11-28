import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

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

function main() {
  const lines = failingLines(readGroups(process.env.SMOKE_DIR));
  if (lines.length === 0) noteMissedCommands(lines);
  execFileSync(
    "gh",
    [
      "label",
      "create",
      "prod-broken",
      "--color",
      "B91C1C",
      "--description",
      "Production smoke failed",
      "--force",
    ],
    { stdio: "inherit" },
  );
  execFileSync(
    "gh",
    [
      "issue",
      "create",
      "--title",
      "Production smoke failed",
      "--label",
      "prod-broken",
      "--body",
      issueBody(lines),
    ],
    { stdio: "inherit" },
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
