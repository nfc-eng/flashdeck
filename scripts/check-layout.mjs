import fs from "node:fs";
import path from "node:path";

const roots = ["apps", "packages", "scripts"];
const extensions = new Set([".ts", ".tsx", ".js", ".mjs", ".css"]);
const skip = new Set(["node_modules", ".next", "dist", "coverage"]);
const failures = [];

for (const root of roots) {
  if (fs.existsSync(root)) visit(root);
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

function visit(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = entries.filter(
    (entry) => entry.isFile() && extensions.has(path.extname(entry.name)),
  );
  if (files.length > 12) {
    failures.push(`${dir} has ${files.length} source files (max 12)`);
  }
  for (const entry of entries) {
    if (entry.isDirectory() && !skip.has(entry.name)) visit(path.join(dir, entry.name));
  }
}
