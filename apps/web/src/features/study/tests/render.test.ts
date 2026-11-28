import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { EditorScreen } from "@/features/editor";
import { RatesTable } from "@/features/measure";
import { AttemptDock } from "../components/attempt-dock";
import { GradeButtons } from "../components/grade-buttons";
import { RatingStrip } from "../components/rating-strip";
import { RoundDone, SessionDone } from "../components/study-states";
import { StudyScreen } from "../components/study-screen";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: noop }),
}));

const card = {
  id: "c1",
  deckId: "d",
  deckTitle: "Shore",
  term: "tide",
  definition: "the rise and fall of the sea",
  snippet: "console.log(1)",
  cardType: "basic",
  flagged: false,
  roll: 0.2,
  pick: 0.2,
  priorSuccesses: 0,
};

describe("grid screens render", () => {
  it("renders study, editor, and stats", () => {
    expect(markup(createElement(StudyScreen, { bundle: deck([]) }))).toContain(
      "Nothing due",
    );
    expect(
      markup(createElement(StudyScreen, { bundle: deck([card, twin]) })),
    ).toContain("Show answer");
    expect(markup(createElement(RoundDone, roundProps()))).toContain("Round done");
    expect(markup(createElement(SessionDone, { reviewed: 1 }))).toContain(
      "card reviewed",
    );
    expect(markup(createElement(GradeButtons, { onSwipe: noop }))).toContain(
      "Didn’t get it",
    );
    expect(markup(createElement(RatingStrip, ratingProps()))).toContain("No idea");
    expect(markup(createElement(AttemptDock, attemptProps()))).toContain("Pick one");
    expect(markup(createElement(EditorScreen))).toContain("Deck title");
    expect(markup(createElement(RatesTable, rateProps()))).toContain("Original card");
  });
});

function deck(cards: (typeof card)[]) {
  return {
    deckId: "d",
    title: "Shore",
    shareUrl: "https://example.com/d/shore",
    cards,
    variants: [],
    forcedKind: null,
  };
}

function pickFace() {
  return {
    holdout: false,
    autoGraded: true,
    kind: "pick-one",
    variantId: null,
    prompt: "Pick",
    answer: "a",
    snippet: "print(1)",
    choices: ["a", "b"],
  };
}

function markup(node: ReactNode) {
  return renderToStaticMarkup(node);
}

const twin = { ...card, id: "c2" };

function roundProps() {
  return { cards: 15, hits: 11, misses: 4, warn: true, onContinue: noop };
}

function ratingProps() {
  return {
    gaps: [{ short: "10m", spoken: "10 minutes" }] as const,
    canUndo: false,
    onUndo: noop,
    onRate: noop,
  };
}

function attemptProps() {
  return { face: pickFace(), attempt: "", onAttempt: noop, onLock: noop };
}

function rateProps() {
  return {
    holdout: { seen: 2, recalled: 1 },
    variant: { seen: 0, recalled: 0 },
    kinds: [],
  };
}

function noop() {
  return null;
}
