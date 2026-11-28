import fs from "node:fs";
import path from "node:path";

const root = "apps/web/src";
const extensions = new Set([".ts", ".tsx"]);
const failures = [];

if (fs.existsSync(root)) visit(root);

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

function visit(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) visit(full);
    else if (extensions.has(path.extname(entry.name))) check(full);
  }
}

function check(file) {
  const source = fs.readFileSync(file, "utf8");
  const owner = featureOf(file);
  const pattern = /from\s+["']([^"']+)["']/gu;
  for (const match of source.matchAll(pattern)) {
    const spec = match[1] ?? "";
    const deep = deepFeature(spec);
    if (!deep) continue;
    if (owner === deep.name && !deep.sub) continue;
    if (deep.sub) {
      failures.push(`${file} imports ${spec}; use @/features/${deep.name}`);
    }
  }
}

function featureOf(file) {
  const marker = `${path.sep}features${path.sep}`;
  const index = file.indexOf(marker);
  if (index < 0) return null;
  return file.slice(index + marker.length).split(path.sep)[0] ?? null;
}

function deepFeature(spec) {
  const alias = spec.match(/^@\/features\/([^/]+)(\/.+)?$/u);
  if (!alias) return null;
  return { name: alias[1] ?? "", sub: Boolean(alias[2]) };
}
