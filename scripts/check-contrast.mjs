import fs from "node:fs";

const css = fs.readFileSync("apps/web/src/app/globals.css", "utf8");
const theme = css.match(/@theme\s*\{([\s\S]*?)\}/u);
const colors = readColors(theme?.[1] ?? "");
const darkBlock = css.match(/prefers-color-scheme:\s*dark\)\s*\{([\s\S]*?)\n\}/u);
const dark = { ...colors, ...readColors(darkBlock?.[1] ?? "") };

const pairs = [
  ["ink", "paper", 4.5],
  ["ink", "card", 4.5],
  ["card", "ink", 4.5],
  ["muted", "paper", 4.5],
  ["muted", "card", 4.5],
  ["good", "good-bg", 4.5],
  ["miss", "miss-bg", 4.5],
];

const failures = [];
check("light", colors);
check("dark", dark);
if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

function readColors(block) {
  const found = {};
  for (const match of block.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/gu)) {
    found[match[1]] = match[2];
  }
  return found;
}

function check(scheme, palette) {
  for (const [fore, back, minimum] of pairs) {
    const ratio = contrast(palette[fore], palette[back]);
    if (ratio < minimum) {
      failures.push(`${scheme} ${fore} on ${back} is ${ratio.toFixed(2)}:1`);
    }
  }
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
