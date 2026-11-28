import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

test("studies a code card with confidence before the output", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "JavaScript gotchas" }).click();
  await expect(page.getByTestId("card")).toBeVisible();
  await expect(page.getByTestId("answer")).toHaveCount(0);
  await page.getByTestId("prediction").fill("12");
  await page.getByTestId("lock-answer").click();
  await expect(page.getByTestId("answer")).toHaveCount(0);
  await page.getByTestId("confidence-4").click();
  await expect(page.getByTestId("answer")).toHaveCount(1);
  const axe = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
  expect(axe.violations).toEqual([]);
});

test("opens a shared collection in a fresh browser", async ({ page, browser }) => {
  const created = await page.request.post("/api/collections", {
    data: { title: "Library" },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string; code: string };
  const imported = await page.request.post(`/api/collections/${body.id}/import`, {
    data: { text: "library\ta room of books\ncat\ta small animal" },
  });
  expect(imported.ok()).toBeTruthy();
  await page.goto(`/d/${body.code}`);
  await expect(page.getByTestId("card")).toBeVisible();
  const share = page.url();
  const fresh = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const visitor = await fresh.newPage();
  await visitor.goto(share);
  const card = visitor.getByTestId("card");
  await expect(card).toBeVisible();
  await expect(card).toContainText(/library|room|cat|animal/iu);
  await rateOnce(visitor);
  const undo = visitor.getByTestId("undo");
  const next = visitor.getByTestId("next-card");
  await expect(async () => {
    if (!(await undo.isEnabled()) && (await next.isVisible())) await next.click();
    await expect(undo).toBeEnabled({ timeout: 500 });
  }).toPass();
  await undo.click();
  await expect(card).toBeVisible();
  await expect(visitor.getByTestId("share")).toBeVisible();
  await fresh.close();
});

test("a right swipe opens the confidence strip", async ({ page }) => {
  const created = await page.request.post("/api/collections", {
    data: { title: "Shore" },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  const added = await page.request.post(`/api/collections/${body.id}/cards`, {
    data: { front: "tide", back: "the rise and fall of the sea" },
  });
  expect(added.ok()).toBeTruthy();
  await page.goto(`/study/${body.id}`);
  await expect(async () => {
    if (!(await page.getByTestId("show-answer").isVisible())) await page.reload();
    await expect(page.getByTestId("show-answer")).toBeVisible({ timeout: 1500 });
  }).toPass();
  await page.getByTestId("show-answer").click();
  const stage = page.getByTestId("stage");
  const box = await stage.boundingBox();
  if (!box) throw new Error("stage missing");
  await page.mouse.move(box.x + 24, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.85, box.y + box.height / 2, {
    steps: 12,
  });
  await page.mouse.up();
  await expect(page.getByTestId("confidence-4")).toBeVisible();
});

async function rateOnce(page: Page) {
  const confidence = page.getByTestId("confidence-4");
  await expect(async () => {
    if (await confidence.isVisible()) return;
    const gotIt = page.getByTestId("got-it");
    const choice = page.getByTestId("choice").first();
    const show = page.getByTestId("show-answer");
    if (await gotIt.isVisible()) await gotIt.click({ timeout: 2000 });
    else if (await choice.isVisible()) await choice.click({ timeout: 2000 });
    else if (await show.isVisible()) await show.click({ timeout: 2000 });
    await expect(confidence).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 15000 });
  await confidence.click();
}
