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
import { ImportForm } from "../components/import-form";
import { NameForm } from "../components/name-form";

const view = {
  id: "deck-1",
  title: "Verbs",
  count: 2,
  due: 1,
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
    expect(imported).toContain("Paste JSON, CSV, or front - back lines");
    expect(imported).toContain("Choose a file");
    expect(imported).toContain("Add cards");
  });
});
