import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const LIMIT = 400;

const exempt =
  /(?:^|\/)(?:pnpm-lock\.yaml|package-lock\.json|yarn\.lock|bun\.lockb?)$|(?:^|\/)__snapshots__\/|\.snap$|\.(?:png|jpe?g|gif|webp|avif|ico|svg)$/iu;

/** Lockfiles, snapshots, and images do not count toward the limit. */
export function isExempt(file: string): boolean {
  return exempt.test(file);
}

export type Numstat = { file: string; added: number; removed: number };

/** Sum added and removed lines, skipping exempt paths. */
export function changedLines(rows: Numstat[]): number {
  return rows
    .filter((row) => !isExempt(row.file))
    .reduce((sum, row) => sum + row.added + row.removed, 0);
}

/** Parse `git diff --numstat` output. A binary dash counts as zero lines. */
export function parseNumstat(text: string): Numstat[] {
  const rows: Numstat[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    const [added, removed, file] = line.split("\t");
    if (!file || added === undefined || removed === undefined) continue;
    rows.push({
      file,
      added: count(added),
      removed: count(removed),
    });
  }
  return rows;
}

function count(value: string): number {
  return value === "-" ? 0 : Number(value);
}

function main(): void {
  const range = process.argv[2] ?? "origin/main...HEAD";
  const text = execFileSync("git", ["diff", "--numstat", range], { encoding: "utf8" });
  const changed = changedLines(parseNumstat(text));
  if (changed > LIMIT) {
    console.error(`PR changes ${changed} lines, over the ${LIMIT} limit.`);
    process.exit(1);
  }
  console.log(`PR changes ${changed} lines.`);
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) main();
