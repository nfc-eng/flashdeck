import { describe, expect, it } from "vitest";

import { divergentMutants, gotchas, mutateSource, runSnippet } from "../index";

describe("sandbox", () => {
  it("runs a snippet and stops an infinite loop", async () => {
    const printed = await runSnippet("console.log(1 + '2')");
    expect(printed).toEqual({ ok: true, output: "12" });
    const timed = await runSnippet("while (true) {}", 200);
    expect(timed.ok).toBe(false);
  });

  it("keeps a mutant only when the output changes", async () => {
    const source = "console.log(1 < 2)";
    const kept = await divergentMutants(source, mutateSource(source));
    expect(kept.some((mutant) => mutant.note.includes("flipped"))).toBe(true);
  });

  it("matches the seed deck to QuickJS", async () => {
    expect(gotchas.length).toBeGreaterThanOrEqual(20);
    for (const gotcha of gotchas) {
      const result = await runSnippet(gotcha.code);
      expect(result).toEqual({ ok: true, output: gotcha.expected });
    }
  });
});
