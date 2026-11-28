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
  ready: 1,
  studyable: true,
  cards: [
    { id: "c1", front: "ir", back: "to go" },
    { id: "c2", front: "ser", back: "to be" },
  ],
};

describe("collection screens", () => {
  it("given no cards, when the collection opens, then study stays hidden", () => {
    const empty = renderToStaticMarkup(
      createElement(CollectionScreen, {
        view: { ...view, count: 0, ready: 0, studyable: false, cards: [] },
      }),
    );
    expect(empty).toContain("No cards yet");
    expect(empty).not.toContain("Study");
    expect(empty).toContain("0 cards, done for today");
    expect(empty).not.toContain("0 due");
    expect(empty).not.toContain("None");
  });

  it("given six cards with none queued, when the header renders, then it says done for today", () => {
    const html = renderToStaticMarkup(
      createElement(CollectionScreen, {
        view: { ...view, count: 6, ready: 0, studyable: false },
      }),
    );
    expect(html).toContain("6 cards, done for today");
    expect(html).not.toContain("Study");
    expect(html).not.toContain("0 due");
  });

  it("given six new cards, when the header renders, then all six are to study", () => {
    const html = renderToStaticMarkup(
      createElement(CollectionScreen, {
        view: { ...view, count: 6, ready: 6, studyable: true },
      }),
    );
    expect(html).toContain("6 cards, 6 to study");
    expect(html).toContain("Study");
  });

  it("given six cards and two ready, when the header renders, then it says 2 to study", () => {
    const html = renderToStaticMarkup(
      createElement(CollectionScreen, {
        view: { ...view, count: 6, ready: 2, studyable: true },
      }),
    );
    expect(html).toContain("6 cards, 2 to study");
    expect(html).toContain("Study");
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
    expect(imported).toContain("Paste JSON, CSV, or front - back lines");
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
    expect(html).toContain("Recall rates");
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
          { id: "sample", title: "JavaScript gotchas", cards: 24, ready: 0 },
          { id: "mine", title: "Spanish verbs", cards: 6, ready: 6 },
        ],
      }),
    );
    const yours = section(html, "your-collections");
    const samples = section(html, "sample-decks");
    expect(yours).toContain("Spanish verbs");
    expect(yours).toContain("6 to study");
    expect(yours).not.toContain("0 due");
    expect(samples).toContain("Done for today");
    expect(yours).not.toContain("JavaScript gotchas");
    expect(yours).not.toContain("No collections yet.");
    expect(samples).toContain("JavaScript gotchas");
    expect(samples).toContain("/c/sample");
    expect(yours).toContain("/c/mine");
  });
});

function section(html: string, testId: string): string {
  const start = html.indexOf(`data-testid="${testId}"`);
  if (start < 0) return "";
  const end = html.indexOf("</section>", start);
  return end < 0 ? "" : html.slice(start, end);
}
