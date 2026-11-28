import { describe, expect, it } from "vitest";

import { emptyHint, skipNotice } from "./notice";

describe("paste notices", () => {
  it("given one skipped row, when the notice is written, then it names the count only", () => {
    expect(skipNotice(1)).toBe("1 row needs a front and a back. It will be skipped.");
  });

  it("given two skipped rows, when the notice is written, then it counts them", () => {
    expect(skipNotice(2)).toBe("2 rows need a front and a back. They will be skipped.");
  });

  it("given no skipped rows, when the notice is written, then there is nothing to say", () => {
    expect(skipNotice(0)).toBeNull();
  });

  it("given an empty paste, when the helper is shown, then it names the formats", () => {
    expect(emptyHint).toBe("One card per line: front, back. JSON or CSV works too.");
  });
});
