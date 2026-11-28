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
  });
});
