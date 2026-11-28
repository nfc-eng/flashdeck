import { expect, test, type Page } from "@playwright/test";

test("dock controls, close, and share are at least 44px", async ({ page }) => {
  await openRating(page);
  await expectDock(page);
  await expectMin(page.getByRole("link", { name: "Close" }), 44, 44);
  await expectMin(page.getByTestId("share"), 44, 44);
  await expectMin(page.getByTestId("confidence-5"), 104, 56);
  await expectOneLine(page);
  await page.setViewportSize({ width: 360, height: 640 });
  await expectOneLine(page);
  const spacing = await page.evaluate(
    () => getComputedStyle(document.body).wordSpacing,
  );
  expect(Number(spacing.replace("px", ""))).toBeGreaterThan(1);
});

async function expectOneLine(page: Page) {
  const label = page.getByTestId("confidence-5").locator("span").nth(1);
  const box = await label.boundingBox();
  expect(box?.height ?? 99).toBeLessThanOrEqual(24);
}

async function openRating(page: Page) {
  const seeded = await page.request.post("/api/seed");
  expect(seeded.ok()).toBeTruthy();
  const body = (await seeded.json()) as { deckId?: string };
  await page.goto(`/study/${body.deckId}?face=predict-output`);
  await page.getByTestId("prediction").fill("12");
  await page.getByTestId("lock-answer").click();
}

async function expectDock(page: Page) {
  const buttons = page.locator("[data-dock] button");
  const count = await buttons.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    await expectMin(buttons.nth(index), 44, 44);
  }
}

async function expectMin(
  locator: ReturnType<Page["locator"]> | ReturnType<Page["getByTestId"]>,
  height: number,
  width: number,
) {
  const box = await locator.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(height);
  expect(box?.width ?? 0).toBeGreaterThanOrEqual(width);
}
