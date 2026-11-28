import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push() {
      return null;
    },
  }),
}));

vi.mock("next/link", () => ({
  default: (props: { href: string; children?: ReactNode }) => {
    const { href, children, ...rest } = props;
    return createElement("a", { href, ...rest }, children);
  },
}));

import { AddCardForm } from "../components/add-card-form";
import { CollectionScreen } from "../components/collection-screen";
import { HomeScreen } from "../components/home-screen";
import { ImportForm } from "../components/import-form";
import { NameForm } from "../components/name-form";

const view = {
  id: "deck-1",
  title: "Verbs",
  count: 2,
  due: 1,
  studyable: true,
  cards: [
    { id: "c1", front: "ir", back: "to go" },
    { id: "c2", front: "ser", back: "to be" },
  ],
};

describe("collection screens", () => {
  it("hides study until the collection has a card", () => {
    const empty = renderToStaticMarkup(
      createElement(CollectionScreen, {
        view: { ...view, count: 0, due: 0, cards: [] },
      }),
    );
    expect(empty).toContain("No cards yet");
    expect(empty).not.toContain("Study");
    expect(empty).toContain("0 cards, 0 due");
  });

  it("hides study when every card is scheduled ahead", () => {
    const html = renderToStaticMarkup(
      createElement(CollectionScreen, {
        view: { ...view, due: 0, studyable: false },
      }),
    );
    expect(html).not.toContain("Study");
    expect(html).not.toContain("No cards yet");
    expect(html).toContain("to go");
  });

  it("lists cards and offers study", () => {
    const html = renderToStaticMarkup(createElement(CollectionScreen, { view }));
    expect(html).toContain("Study");
    expect(html).toContain("2 cards, 1 due");
    expect(html).toContain("to go");
    expect(html).toContain(`/study/${view.id}`);
  });

  it("renders the name, card, and import forms", () => {
    const name = renderToStaticMarkup(createElement(NameForm));
    const card = renderToStaticMarkup(
      createElement(AddCardForm, { collectionId: view.id }),
    );
    const imported = renderToStaticMarkup(
      createElement(ImportForm, { collectionId: view.id }),
    );
    expect(name).toContain("Create");
    expect(name).toContain("Name");
    expect(card).toContain("Save and add another");
    expect(card).toContain("Front");
    expect(card).toContain("Back");
    expect(imported).toContain("Paste JSON, CSV, or one card per line: front, back");
    expect(imported).not.toContain("front - back");
    expect(imported).toContain("Choose a file");
    expect(imported).toContain("Add cards");
  });
});

describe("home screen", () => {
  it("keeps an empty collection list honest and parks the sample below it", () => {
    const html = renderToStaticMarkup(createElement(HomeScreen, { collections: [] }));
    expect(html).toContain("No collections yet.");
    expect(html).toContain("Try a sample");
    expect(html).toContain("JavaScript gotchas");
    expect(html).toContain("Stats");
    expect(html).toContain("cards to try the app");
    expect(html).not.toContain("Recall rates");
    expect(html).not.toContain("Nothing due");
    expect(html).not.toContain("0 due");
    expect(html).not.toContain("None");
    const yours = section(html, "your-collections");
    const samples = section(html, "sample-decks");
    expect(yours).toContain("No collections yet.");
    expect(yours).not.toContain("JavaScript gotchas");
    expect(samples).toContain("Try a sample");
    expect(samples).toContain("JavaScript gotchas");
  });

  it("lists a real collection apart from the sample deck", () => {
    const html = renderToStaticMarkup(
      createElement(HomeScreen, {
        collections: [
          { id: "sample", title: "JavaScript gotchas", cards: 24, due: 3, queued: 6 },
          { id: "mine", title: "Spanish verbs", cards: 4, due: 1, queued: 1 },
        ],
      }),
    );
    const yours = section(html, "your-collections");
    const samples = section(html, "sample-decks");
    expect(yours).toContain("Spanish verbs");
    expect(yours).not.toContain("JavaScript gotchas");
    expect(yours).not.toContain("No collections yet.");
    expect(samples).toContain("JavaScript gotchas");
    expect(samples).toContain("/c/sample");
    expect(yours).toContain("/c/mine");
    expect(html).toContain("7 to study");
    expect(yours).toContain("1 to study");
    expect(samples).toContain("6 to study");
    expect(html).not.toContain("0 due");
    expect(html).not.toContain("None");
  });

  it("says the day is done only when every collection is caught up", () => {
    const html = renderToStaticMarkup(
      createElement(HomeScreen, {
        collections: [
          { id: "mine", title: "Spanish verbs", cards: 4, due: 0, queued: 0 },
        ],
      }),
    );
    expect(html).toContain("Nothing due");
    expect(html).toContain("Cards come back on their schedule.");
    expect(html).toContain("Done for today");
    expect(html).not.toContain("0 due");
    expect(html).not.toContain(">None<");
    expect(html).not.toContain("to study");
  });
});

function section(html: string, testId: string): string {
  const start = html.indexOf(`data-testid="${testId}"`);
  if (start < 0) return "";
  const end = html.indexOf("</section>", start);
  return end < 0 ? "" : html.slice(start, end);
}
