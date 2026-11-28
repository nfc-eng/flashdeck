import { describe, expect, it } from "vitest";

import { buildVariants, clozeVariant, pickOneVariant, reverseVariant } from "../index";

describe("generators", () => {
  it("reverses the sides", () => {
    expect(reverseVariant("cat", "a small animal")?.payload["prompt"]).toBe(
      "a small animal",
    );
  });

  it("blanks a content word from the answer", () => {
    const cloze = clozeVariant("a place for books");
    expect(cloze?.payload["answer"]).toBe("place");
    expect(cloze?.payload["prompt"]).toContain("____");
  });

  it("builds choices from other cards", () => {
    const picked = pickOneVariant({
      prompt: "cat",
      answer: "a small animal",
      distractors: ["a small animal", "a flying machine"],
      random: () => 0,
    });
    const choices = picked?.payload["choices"];
    expect(choices).toContain("a small animal");
    expect(choices).toContain("a flying machine");
  });

  it("builds text variants for a basic card", async () => {
    const drafts = await buildVariants({
      card: {
        cardType: "basic",
        term: "library",
        definition: "a place for books",
        snippet: null,
      },
      distractors: ["a small animal"],
      random: () => 0.4,
    });
    expect(drafts.map((draft) => draft.kind)).toEqual(["reverse", "cloze", "pick-one"]);
  });
});
