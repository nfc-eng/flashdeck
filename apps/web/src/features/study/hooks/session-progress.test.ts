import { describe, expect, it } from "vitest";

import { openModel } from "../lib/machine";
import type { StudyCard } from "../lib/types";
import {
  placeModel,
  readReviewed,
  writeProgress,
  type SessionStore,
} from "./session-progress";

describe("session progress", () => {
  it("given a saved place, when the same queue reloads, then the reviewed count returns", () => {
    const store = memory();
    writeProgress(store, "deck", 1, ["b", "c", "d", "e"]);
    expect(readReviewed(store, "deck", ["b", "c", "d", "e"])).toBe(1);
  });

  it("given a saved place, when the queue is a new session, then the count starts over", () => {
    const store = memory();
    writeProgress(store, "deck", 1, ["b", "c"]);
    expect(readReviewed(store, "deck", ["a", "b", "c"])).toBe(0);
    expect(readReviewed(store, "other", ["b", "c"])).toBe(0);
  });

  it("given a saved place, when the open model is behind, then it catches up", () => {
    const store = memory();
    const card = studyCard("b");
    writeProgress(store, "deck", 1, [card.id]);
    const opened = openModel([card], false, 15);
    expect(placeModel(opened, "deck", store).reviewed).toBe(1);
    expect(placeModel({ ...opened, reviewed: 2 }, "deck", store).reviewed).toBe(2);
  });

  it("given a broken saved place, when it is read, then the count starts over", () => {
    const store = memory();
    store.setItem("flashdeck-session:deck", "{");
    expect(readReviewed(store, "deck", ["a"])).toBe(0);
  });
});

function studyCard(id: string): StudyCard {
  return {
    id,
    deckId: "deck",
    deckTitle: "Place",
    term: id,
    definition: "back",
    snippet: null,
    cardType: "basic",
    flagged: false,
    roll: 0,
    pick: 0,
    priorSuccesses: 0,
  };
}

function memory(): SessionStore {
  const rows = new Map<string, string>();
  return {
    getItem: (key) => rows.get(key) ?? null,
    setItem: (key, value) => {
      rows.set(key, value);
    },
  };
}
