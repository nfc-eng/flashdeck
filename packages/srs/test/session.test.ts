import { describe, expect, it } from "vitest";

import { createSession, emptyCard, reduceSession, type StudyCard } from "../src/index";
import { answerPrompt, skipPrompt } from "../src/session/prompts";

const now = Date.parse("2026-03-01T00:00:00.000Z");

function card(id: string): StudyCard {
  return {
    id,
    deckId: "deck",
    deckTitle: "Deck",
    term: id,
    definition: `${id} back`,
    cardType: "basic",
    flagged: false,
    isNew: true,
    streak: 0,
    successes: 0,
    lapses: 0,
    memory: null,
  };
}

describe("session", () => {
  it("rates, reschedules a miss, and undoes it", async () => {
    const memory = await emptyCard("a", new Date(now), 0.9);
    let session = createSession({
      cards: [card("a"), card("b")],
      roundSize: 15,
      graduateAfter: 1,
      promptsEnabled: false,
      deckPromptsOff: [],
      cram: false,
    });
    session = reduceSession(session, { type: "reveal" });
    session = reduceSession(session, { type: "swipe", swipe: "left" });
    session = reduceSession(session, { type: "rate", confidence: 4, memory, now });
    expect(session.queue.map((item) => item.id)).toContain("a");
    expect(session.note).toContain("sure");
    session = reduceSession(session, { type: "undo" });
    expect(session.queue[0]?.id).toBe("a");
    expect(session.stats.undos).toBe(1);
  });

  it("opens a prompt, skips it, and continues", async () => {
    const memory = await emptyCard("a", new Date(now), 0.9);
    let session = createSession({
      cards: [{ ...card("a"), successes: 2, lapses: 1, isNew: false }],
      roundSize: 1,
      graduateAfter: 1,
      promptsEnabled: true,
      deckPromptsOff: [],
      cram: false,
    });
    session = reduceSession(session, { type: "commit", commitment: "unsure" });
    session = reduceSession(session, { type: "swipe", swipe: "right" });
    session = reduceSession(session, { type: "rate", confidence: 1, memory, now });
    if (session.phase === "elaborate") {
      session = reduceSession(session, { type: "answer-prompt" });
    }
    session = reduceSession(session, { type: "continue" });
    expect(
      session.phase === "prompt" ||
        session.phase === "done" ||
        session.phase === "summary",
    ).toBe(true);
  });

  it("backs a deck off after three skipped prompts", () => {
    let session = createSession({
      cards: [card("a")],
      roundSize: 15,
      graduateAfter: 2,
      promptsEnabled: true,
      deckPromptsOff: [],
      cram: false,
    });
    const prompt = { cardId: "a", deckId: "deck", kind: "explain" as const };
    session = skipPrompt({ ...session, elaborate: prompt }, now);
    expect(session.stats.promptsSkipped).toBe(1);
    expect(session.deckBackoffUntil.deck).toBeUndefined();
    session = skipPrompt({ ...session, elaborate: prompt }, now);
    session = skipPrompt({ ...session, elaborate: prompt }, now);
    expect(session.deckBackoffUntil.deck).toBe(now + 7 * 24 * 60 * 60 * 1000);
    session = answerPrompt({ ...session, elaborate: prompt });
    expect(session.stats.promptsAnswered).toBe(1);
    expect(session.elaborate).toBeNull();
    expect(skipPrompt(session, now).phase).toBe("prompt");
  });

  it("ends when the queue is empty", () => {
    const session = createSession({
      cards: [],
      roundSize: 15,
      graduateAfter: 2,
      promptsEnabled: true,
      deckPromptsOff: [],
      cram: false,
    });
    expect(session.phase).toBe("done");
  });
});
