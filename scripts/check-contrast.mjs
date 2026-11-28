import fs from "node:fs";
import path from "node:path";

const pairs = [
  ["ink", "paper", 4.5],
  ["ink", "card", 4.5],
  ["card", "ink", 4.5],
  ["muted", "paper", 4.5],
  ["muted", "card", 4.5],
  ["muted", "sunken", 4.5],
  ["ink", "sunken", 4.5],
  ["ink", "good-bg", 4.5],
  ["ink", "miss-bg", 4.5],
  ["accent", "paper", 4.5],
  ["accent", "card", 4.5],
  ["accent", "sunken", 4.5],
  ["good", "good-bg", 4.5],
  ["miss", "miss-bg", 4.5],
  ["miss", "paper", 4.5],
  ["on-conf", "conf-1", 4.5],
  ["on-conf", "conf-2", 4.5],
  ["on-conf", "conf-3", 4.5],
  ["on-conf", "conf-4", 4.5],
  ["on-conf", "conf-5", 4.5],
];

export function collectFailures(css) {
  const light = readColors(themeBlock(css));
  const darkBlock = sliceBlock(css, "@media (prefers-color-scheme: dark)");
  const failures = [];
  if (!darkBlock) failures.push("dark theme block is missing");
  const dark = { ...light, ...readColors(darkBlock) };
  grade("light", light, failures);
  grade("dark", dark, failures);
  return failures;
}

function grade(name, colors, failures) {
  for (const [fore, back, minimum] of pairs) {
    notePair({ name, colors, fore, back, minimum, failures });
  }
}

function notePair(input) {
  const front = input.colors[input.fore];
  const behind = input.colors[input.back];
  if (!front || !behind) {
    input.failures.push(`${input.name} missing ${input.fore} or ${input.back}`);
    return;
  }
  const ratio = contrast(front, behind);
  if (ratio < input.minimum) {
    input.failures.push(
      `${input.name} ${input.fore} on ${input.back} is ${ratio.toFixed(2)}:1`,
    );
  }
}

function themeBlock(css) {
  return css.match(/@theme\s*\{([\s\S]*?)\}/u)?.[1] ?? "";
}

function sliceBlock(css, marker) {
  const start = css.indexOf(marker);
  if (start < 0) return "";
  const open = css.indexOf("{", start);
  if (open < 0) return "";
  let depth = 0;
  for (let index = open; index < css.length; index += 1) {
    depth = stepDepth(css[index], depth);
    if (depth === 0) return css.slice(open + 1, index);
  }
  return "";
}

function stepDepth(char, depth) {
  if (char === "{") return depth + 1;
  if (char === "}") return depth - 1;
  return depth;
}

function readColors(block) {
  const colors = {};
  for (const match of block.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/gu)) {
    colors[match[1]] = match[2];
  }
  return colors;
}

function contrast(fore, back) {
  const lighter = Math.max(luminance(fore), luminance(back));
  const darker = Math.min(luminance(fore), luminance(back));
  return (lighter + 0.05) / (darker + 0.05);
}

function luminance(hex) {
  const channels = [1, 3, 5].map((index) => channel(hex.slice(index, index + 2)));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function channel(pair) {
  const value = Number.parseInt(pair, 16) / 255;
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

const entry = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (entry.endsWith(`${path.sep}check-contrast.mjs`)) {
  const css = fs.readFileSync("apps/web/src/app/globals.css", "utf8");
  const failures = collectFailures(css);
  if (failures.length > 0) {
    console.error(failures.join("\n"));
    process.exit(1);
  }
}
