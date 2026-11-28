import { describe, expect, it } from "vitest";

import { sessionSize } from "./due-count";

describe("session size", () => {
  it("counts due reviews and up to 20 new cards", () => {
    const now = 1_000;
    const cards = [
      { id: "due", deckId: "d", isNew: false, dueAt: 500 },
      { id: "later", deckId: "d", isNew: false, dueAt: 5_000 },
      { id: "new", deckId: "d", isNew: true, dueAt: null },
    ];
    expect(sessionSize(cards, now)).toBe(2);
  });
});
