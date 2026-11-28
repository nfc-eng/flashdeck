import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Preview } from "./preview";

describe("card preview", () => {
  it("numbers the parsed rows", () => {
    const html = renderToStaticMarkup(
      createElement(Preview, {
        preview: [{ term: "library", definition: "a room of books" }],
        onRows: () => null,
      }),
    );
    expect(html).toContain("01");
    expect(html).toContain("1 card ready");
  });
});
