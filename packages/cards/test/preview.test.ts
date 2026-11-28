import { describe, expect, it } from "vitest";

import { previewImport } from "../src/index";

describe("previewImport", () => {
  it("given a JSON array of front and back, when you preview it, then both cards come back", () => {
    const preview = previewImport(
      '[{"front":"cat","back":"a small animal"},{"front":"dog","back":"barks"}]',
    );
    expect(preview.cards).toEqual([
      { front: "cat", back: "a small animal" },
      { front: "dog", back: "barks" },
    ]);
    expect(preview.issues).toEqual([]);
  });

  it("given term and question rows, when you preview them, then both shapes are cards", () => {
    const preview = previewImport(
      '[{"term":"library","definition":"a room of books"},{"question":"tide","answer":"the sea rising"}]',
    );
    expect(preview.cards).toEqual([
      { front: "library", back: "a room of books" },
      { front: "tide", back: "the sea rising" },
    ]);
  });

  it("given a JSON card missing a side, when you preview it, then that row is named", () => {
    const preview = previewImport(
      '[{"front":"cat","back":"animal"},{"front":"dog"},{"question":"","answer":"nope"},"nope"]',
    );
    expect(preview.cards).toEqual([{ front: "cat", back: "animal" }]);
    expect(preview.issues).toEqual([
      { row: 2, message: "Needs a back." },
      { row: 3, message: "Needs a front." },
      { row: 4, message: "This row is not a card." },
    ]);
  });

  it("given JSON that is not an array, when you preview it, then the paste is refused", () => {
    expect(previewImport('{"front":"cat","back":"animal"}').issues).toEqual([
      { row: 1, message: "Paste a JSON array of cards." },
    ]);
    expect(previewImport("{").issues[0]?.message).toBe("This is not valid JSON.");
  });

  it("given CSV, TSV, and front - back lines, when you preview them, then each becomes a card", () => {
    expect(previewImport("cat, a small animal").cards[0]).toEqual({
      front: "cat",
      back: "a small animal",
    });
    expect(previewImport("library\ta room of books").cards[0]?.front).toBe("library");
    expect(previewImport("tide - the rise of the sea").cards[0]?.back).toBe(
      "the rise of the sea",
    );
  });

  it("given a header row of front, term, or question, when you preview it, then the header is skipped", () => {
    expect(previewImport("front,back\ncat,a small animal").cards).toEqual([
      { front: "cat", back: "a small animal" },
    ]);
    expect(previewImport("Term\tDefinition\nlibrary\ta room").cards).toEqual([
      { front: "library", back: "a room" },
    ]);
    expect(previewImport("QUESTION - answer\ntide - the sea").cards[0]?.front).toBe(
      "tide",
    );
    expect(previewImport("front,back").cards).toEqual([]);
  });

  it("given a pasted row with no back, when you preview it, then the line is named", () => {
    const preview = previewImport("cat - animal\nonly-front\ndog - barks");
    expect(preview.cards).toHaveLength(2);
    expect(preview.issues).toEqual([
      { row: 2, message: "This line needs a front and a back." },
    ]);
  });
});
