import { expect, test, type Page } from "@playwright/test";

test("a round names its size and can stop", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const created = await page.request.post("/api/collections", {
    data: { title: "Rounds" },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  const lines = Array.from(
    { length: 16 },
    (_, index) => `term ${index} - back ${index}`,
  );
  const imported = await page.request.post(`/api/collections/${body.id}/import`, {
    data: { text: lines.join("\n") },
  });
  expect(imported.ok()).toBeTruthy();
  await page.goto(`/study/${body.id}?face=original`);
  const round = page.getByRole("heading", { name: "Round done" });
  for (let step = 0; step < 80; step += 1) {
    if (await round.isVisible()) break;
    await rateFlip(page);
  }
  await expect(round).toBeVisible();
  await expect(page.getByText("You finished 15 cards in this round.")).toBeVisible();
  await page.getByRole("link", { name: "Stop for now" }).click();
  await expect(page.getByRole("heading", { name: "Rounds" })).toBeVisible();
});

async function rateFlip(page: Page): Promise<void> {
  const show = page.getByTestId("show-answer");
  if (await show.isVisible()) await show.click();
  const got = page.getByTestId("got-it");
  if (await got.isVisible()) await got.click();
  const confidence = page.getByTestId("confidence-1");
  if (await confidence.isVisible()) await confidence.click();
}
