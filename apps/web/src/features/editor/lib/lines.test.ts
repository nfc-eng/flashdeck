import { describe, expect, it } from "vitest";

import { readyLabel, skippedLine } from "./lines";

describe("skipped lines", () => {
  it("numbers a skipped row from the paste", () => {
    const paste = "library\ta room\nbad row\ncat\ta small animal";
    expect(skippedLine(paste, "bad row")).toBe(2);
    expect(readyLabel(1)).toBe("1 card ready");
    expect(readyLabel(12)).toBe("12 cards ready");
  });
});
