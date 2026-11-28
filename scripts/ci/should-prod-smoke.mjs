import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { pathToFileURL } from "node:url";

const completed = "Deployment has completed";

export function completedVercelDeploy(event) {
  return (
    event?.context === "Vercel" &&
    event?.state === "success" &&
    event?.description === completed
  );
}

/** Smoke a manual run, or a finished Vercel deploy of a main commit. */
export function shouldSmoke(input) {
  if (input.eventName === "workflow_dispatch") return true;
  if (input.eventName !== "status") return false;
  if (!completedVercelDeploy(input.event)) return false;
  return input.onMain === true;
}

export function commitIsOnMain(sha, run = git) {
  if (!sha) return false;
  return ancestor(sha, "origin/main", run) || ancestor(sha, "main", run);
}

function ancestor(sha, ref, run) {
  try {
    run("git", ["merge-base", "--is-ancestor", sha, ref]);
    return true;
  } catch {
    return false;
  }
}

function git(command, args) {
  execFileSync(command, args, { stdio: "ignore" });
}

function readEvent() {
  const file = process.env.GITHUB_EVENT_PATH;
  if (!file) return {};
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function writeOutput(smoke) {
  const line = `smoke=${smoke ? "true" : "false"}\n`;
  const file = process.env.GITHUB_OUTPUT;
  if (file) fs.appendFileSync(file, line);
  else console.log(line.trim());
}

function main() {
  const eventName = process.env.GITHUB_EVENT_NAME ?? "";
  const event = readEvent();
  const onMain = eventName === "status" ? commitIsOnMain(event.sha ?? "") : true;
  writeOutput(shouldSmoke({ eventName, event, onMain }));
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) main();
