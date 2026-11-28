import { describe, expect, it } from "vitest";

import { summarize } from "../index";

describe("summarize", () => {
  it("splits holdout reviews from variant reviews", () => {
    const summary = summarize([
      { holdout: 1, variant_kind: null, grade: 3 },
      { holdout: 0, variant_kind: "cloze", grade: 1 },
      { holdout: 0, variant_kind: "cloze", grade: 3 },
    ]);
    expect(summary.holdout).toEqual({ seen: 1, recalled: 1 });
    expect(summary.variant).toEqual({ seen: 2, recalled: 1 });
    expect(summary.kinds[0]).toEqual({ kind: "cloze", rate: { seen: 2, recalled: 1 } });
  });
});
