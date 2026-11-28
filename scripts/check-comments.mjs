import fs from "node:fs";
import path from "node:path";

const roots = ["apps", "packages", "scripts"];
const extensions = new Set([".ts", ".tsx", ".js", ".mjs"]);
const skip = new Set(["node_modules", ".next", "dist", "coverage"]);
const codeStart =
  /^(const|let|var|function|return|import|export|if|for|while|class|type|interface|await|throw)\b/u;

const files = process.argv
  .slice(2)
  .filter((file) => extensions.has(path.extname(file)));
const targets = files.length > 0 ? files : walk(roots);
const failures = [];

for (const file of targets) {
  const problems = inspect(file, fs.readFileSync(file, "utf8"));
  for (const problem of problems) failures.push(`${file}: ${problem}`);
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

function walk(dirs) {
  const found = [];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    collect(dir, found);
  }
  return found;
}

function collect(dir, found) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collect(full, found);
    else if (
      extensions.has(path.extname(entry.name)) &&
      entry.name !== "next-env.d.ts"
    ) {
      found.push(full);
    }
  }
}

function inspect(_file, source) {
  const problems = [];
  const counts = countLines(stripLicense(source), problems);
  if (counts.sourceLines > 0 && counts.comments / counts.sourceLines > 0.1) {
    problems.push(
      `comments are ${(counts.comments / counts.sourceLines).toFixed(2)} of source lines`,
    );
  }
  return problems;
}

function stripLicense(source) {
  const match = source.match(/^\s*\/\*[\s\S]*?\*\//u);
  if (!match) return source;
  const block = match[0];
  if (block.split("\n").length > 8 || !/license|spdx/iu.test(block)) return source;
  return source.slice(block.length);
}

function countLines(source, problems) {
  const state = { comments: 0, sourceLines: 0, inBlock: false };
  for (const line of source.split("\n")) noteLine(line, state, problems);
  return state;
}

function noteLine(line, state, problems) {
  const trimmed = line.trim();
  if (trimmed === "") return;
  state.sourceLines += 1;
  if (isComment(trimmed, state.inBlock)) {
    state.comments += 1;
    noteComment(trimmed, problems);
  }
  state.inBlock = nextBlock(trimmed, state.inBlock);
}

function isComment(trimmed, inBlock) {
  return (
    inBlock ||
    trimmed.startsWith("/*") ||
    trimmed.startsWith("*") ||
    trimmed.startsWith("//")
  );
}

function nextBlock(trimmed, inBlock) {
  if (trimmed.startsWith("/*") && !trimmed.includes("*/")) return true;
  if (inBlock && trimmed.includes("*/")) return false;
  return inBlock;
}

function noteComment(trimmed, problems) {
  const body = trimmed.replace(/^\/\/\s?/u, "").replace(/^\*\s?/u, "");
  if (codeStart.test(body) || /;\s*$/u.test(body)) {
    problems.push(`commented-out code: ${trimmed}`);
  }
  if (/\b(todo|fixme|xxx)\b/iu.test(body) && !/(#\d+|issues\/\d+)/u.test(body)) {
    problems.push(`TODO/FIXME needs an issue link: ${trimmed}`);
  }
}
