import { describe, expect, it } from "vitest";

import { shareLink } from "./share";

describe("shareLink", () => {
  it("uses the share sheet and falls back to copy", async () => {
    let copied = "";
    const shared = await shareLink({
      url: "https://flashdeck.example/d/abcd1234",
      title: "Library",
      share: () => Promise.resolve(),
      write: async (value) => {
        copied = value;
      },
    });
    expect(shared).toBe("Shared");
    expect(copied).toBe("");
    const fallback = await shareLink({
      url: "https://flashdeck.example/d/abcd1234",
      title: "Library",
      write: async (value) => {
        copied = value;
      },
    });
    expect(fallback).toBe("Link copied");
    expect(copied).toContain("/d/abcd1234");
  });
});
