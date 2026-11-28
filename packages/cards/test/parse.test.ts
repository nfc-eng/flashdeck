import { describe, expect, it } from "vitest";

import { needsSplit, parseCards } from "../src/index";

describe("parseCards", () => {
  it("reads a Quizlet tab export", () => {
    const parsed = parseCards("library\ta room of books\ncat\ta small animal");
    expect(parsed.cards).toEqual([
      { term: "library", definition: "a room of books" },
      { term: "cat", definition: "a small animal" },
    ]);
    expect(parsed.skipped).toEqual([]);
  });

  it("reads commas, dashes, and colons", () => {
    expect(parseCards("cat, a small animal").cards[0]?.definition).toBe(
      "a small animal",
    );
    expect(parseCards("cat - a small animal").cards[0]?.term).toBe("cat");
    expect(parseCards("cat: a small animal").cards[0]?.term).toBe("cat");
  });

  it("keeps a row that has no pair", () => {
    const parsed = parseCards("only-term");
    expect(parsed.cards).toEqual([]);
    expect(parsed.skipped[0]?.reason).toContain("definition");
  });

  it("flags a definition with two sentences", () => {
    expect(needsSplit("Cats sleep. Dogs run.")).toBe(true);
    expect(needsSplit("Cats sleep")).toBe(false);
    expect(needsSplit("a".repeat(181))).toBe(true);
  });

  it("keeps a comma inside quotes and unescapes doubled quotes", () => {
    const parsed = parseCards('"tide, the sea","say ""hi"""');
    expect(parsed.cards).toEqual([{ term: "tide, the sea", definition: 'say "hi"' }]);
    expect(parseCards('"",a definition').skipped).toHaveLength(1);
    expect(parseCards(" \n")).toEqual({ cards: [], skipped: [] });
  });

  it("pairs semicolon rows and honors an explicit separator", () => {
    const paired = parseCards("tide;the rise and fall of the sea;ember;a glowing coal");
    expect(paired.cards).toEqual([
      { term: "tide", definition: "the rise and fall of the sea" },
      { term: "ember", definition: "a glowing coal" },
    ]);
    const named = parseCards("tide|the sea", { termSep: "|" });
    expect(named.cards[0]).toEqual({ term: "tide", definition: "the sea" });
  });
});
