import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

test("given the merged pull requests on main, when a reader opens CHANGELOG.md, then the notes follow Keep a Changelog and lead with what a person can see", () => {
  const text = fs.readFileSync("CHANGELOG.md", "utf8");
  assert.match(text, /keepachangelog\.com/u);
  assert.match(text, /^## \[Unreleased\]$/mu);
  assert.match(text, /^## \[0\.1\.0\] - 2026-11-28$/mu);
  const added = text.indexOf("### Added");
  const fixed = text.indexOf("### Fixed");
  const changed = text.indexOf("### Changed");
  assert.ok(added > 0 && fixed > added && changed > fixed);
  assert.match(section(text, "### Added", "### Fixed"), /FSRS/u);
  assert.match(section(text, "### Added", "### Fixed"), /share link/iu);
  assert.match(section(text, "### Fixed", "### Changed"), /Undo/u);
  assert.match(section(text, "### Fixed", "### Changed"), /phone/iu);
  assert.match(section(text, "### Changed", ""), /AUTH_SECRET/u);
});

function section(text, start, end) {
  const from = text.indexOf(start);
  const to = end ? text.indexOf(end) : text.length;
  assert.ok(from >= 0 && to > from);
  return text.slice(from, to);
}
