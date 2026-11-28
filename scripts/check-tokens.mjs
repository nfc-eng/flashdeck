import fs from "node:fs";
import path from "node:path";

const root = "apps/web/src";
const failures = [];
walk(root);
if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".tsx")) scan(full);
  }
}

function scan(file) {
  const source = fs.readFileSync(file, "utf8");
  for (const match of source.matchAll(/className=(?:"([^"]+)"|\{`([^`]*)`\})/gu)) {
    const value = match[1] ?? match[2] ?? "";
    if (value.includes("[")) failures.push(`${file} uses an arbitrary class: ${value}`);
    if (/\bfont-serif\b/u.test(value)) failures.push(`${file} uses font-serif`);
    if (/\brounded\b/u.test(value)) failures.push(`${file} uses a radius class`);
    if (/\bshadow\b/u.test(value)) failures.push(`${file} uses a shadow class`);
    if (/(^|\s)border(\s|$)/u.test(value)) failures.push(`${file} uses a 1px border`);
  }
}
