import { describe, expect, it } from "vitest";

import { fullest } from "./lead";

describe("home lead", () => {
  it("uses the fullest collection, not the sum", () => {
    const lead = fullest([
      { id: "a", title: "Spanish", cards: 10, due: 6 },
      { id: "b", title: "Shore", cards: 4, due: 8 },
    ]);
    expect(lead?.due).toBe(8);
    expect(lead?.id).toBe("b");
  });
});
