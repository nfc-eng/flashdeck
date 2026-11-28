import { expect, test, type Page } from "@playwright/test";

test("study stays hidden once nothing is due", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const id = await deck(page, "One", 1);
  await page.goto(`/study/${id}?face=original`);
  const saved = page.waitForResponse(
    (response) => response.url().includes("/api/reviews") && response.ok(),
  );
  await finish(page);
  await saved;
  await expect(page.getByRole("heading", { name: "Done for today" })).toBeVisible();
  await page.goto(`/c/${id}`);
  await expect(page.getByTestId("study")).toHaveCount(0);
  await expect(page.getByText("No cards yet")).toHaveCount(0);
  await page.goto(`/study/${id}?face=original`);
  await expect(page.getByRole("heading", { name: "Nothing due" })).toBeVisible();
  await expect(page.getByText("Come back when a card is ready.")).toBeVisible();
  await expect(page.getByText("You finished the cards")).toHaveCount(0);
});

test("a capped session says more cards are waiting", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const id = await deck(page, "Many", 25);
  await page.goto(`/c/${id}`);
  await expect(page.getByTestId("study")).toBeVisible();
  await page.goto(`/study/${id}?face=original`);
  await expect(page.getByText("1 of 20")).toBeVisible();
  await finish(page);
  await expect(
    page.getByRole("heading", { name: "That's all for today" }),
  ).toBeVisible();
  await expect(
    page.getByText("More cards are waiting for another session."),
  ).toBeVisible();
  await expect(page.getByText("You finished the cards")).toHaveCount(0);
});

async function deck(page: Page, title: string, count: number): Promise<string> {
  const created = await page.request.post("/api/collections", { data: { title } });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  const lines = Array.from(
    { length: count },
    (_, index) => `term ${index} - back ${index}`,
  );
  const imported = await page.request.post(`/api/collections/${body.id}/import`, {
    data: { text: lines.join("\n") },
  });
  expect(imported.ok()).toBeTruthy();
  return body.id;
}

async function finish(page: Page): Promise<void> {
  const heading = page.getByRole("heading", {
    name: /Done for today|Nothing due|That's all for today/u,
  });
  for (let step = 0; step < 80; step += 1) {
    if (await heading.isVisible()) return;
    const keep = page.getByRole("button", { name: "Keep going" });
    if (await keep.isVisible()) {
      await keep.click();
      continue;
    }
    const show = page.getByTestId("show-answer");
    if (await show.isVisible()) await show.click();
    const got = page.getByTestId("got-it");
    if (await got.isVisible()) await got.click();
    const confidence = page.getByTestId("confidence-1");
    if (await confidence.isVisible()) await confidence.click();
  }
  await expect(heading).toBeVisible();
}
