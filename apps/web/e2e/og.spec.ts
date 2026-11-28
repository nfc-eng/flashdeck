import { expect, test } from "@playwright/test";

test("open graph image is a png", async ({ request }) => {
  const created = await request.post("/api/decks", {
    data: {
      title: "Library",
      cards: [{ term: "cat", definition: "a small animal" }],
    },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { code: string };
  const image = await request.get(`/d/${body.code}/opengraph-image`);
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"] ?? "").toContain("image/");
  expect((await image.body()).byteLength).toBeGreaterThan(32);
});
