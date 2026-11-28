import { describe, expect, it } from "vitest";

import { promptKind, shouldPrompt, type PromptInput } from "../src/index";

const base: PromptInput = {
  enabled: true,
  deckOff: false,
  skipsInARow: 0,
  promptsThisSession: 0,
  cardsSincePrompt: 10,
  firstExposure: false,
  lastPromptAt: null,
  now: 1_000_000,
  confidence: 1,
  swipe: "right",
  lapses: 0,
};

describe("prompts", () => {
  it("fires on a shaky right answer and stays quiet otherwise", () => {
    expect(shouldPrompt(base)).toBe(true);
    expect(shouldPrompt({ ...base, confidence: 4, swipe: "right", lapses: 0 })).toBe(
      false,
    );
    expect(shouldPrompt({ ...base, confidence: 4, swipe: "left", lapses: 0 })).toBe(
      true,
    );
    expect(shouldPrompt({ ...base, confidence: 4, swipe: "right", lapses: 3 })).toBe(
      true,
    );
    expect(shouldPrompt({ ...base, firstExposure: true })).toBe(false);
    expect(shouldPrompt({ ...base, cardsSincePrompt: 3 })).toBe(false);
    expect(shouldPrompt({ ...base, promptsThisSession: 3 })).toBe(false);
    expect(shouldPrompt({ ...base, skipsInARow: 3, lastPromptAt: null })).toBe(false);
    expect(shouldPrompt({ ...base, deckOff: true })).toBe(false);
    expect(shouldPrompt({ ...base, lastPromptAt: base.now - 1000 })).toBe(false);
  });

  it("alternates explain and example", () => {
    expect(promptKind(0)).toBe("explain");
    expect(promptKind(1)).toBe("example");
  });
});
