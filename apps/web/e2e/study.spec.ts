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
  await expect(page.getByTestId("answer")).toBeVisible();
  const axe = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
  expect(axe.violations).toEqual([]);
});

test("creates a deck from a paste and opens the share link", async ({
  page,
  browser,
}) => {
  await page.goto("/new");
  await page.getByTestId("paste").fill("library\ta room of books\ncat\ta small animal");
  await expect(page.getByLabel("Term library")).toHaveValue("library");
  await page.getByLabel("Deck title").fill("Library");
  await page.getByTestId("done").click();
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
  await page.goto("/new");
  await page.getByTestId("paste").fill("tide\tthe rise and fall of the sea");
  await page.getByLabel("Deck title").fill("Shore");
  await page.getByTestId("done").click();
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
  const show = page.getByTestId("show-answer");
  const choice = page.getByTestId("choice").first();
  await expect(show.or(choice)).toBeVisible();
  if (await show.isVisible()) await show.click();
  if (await choice.isVisible()) await choice.click();
  const gotIt = page.getByTestId("got-it");
  const confidence = page.getByTestId("confidence-4");
  await expect(gotIt.or(confidence)).toBeVisible();
  if (await gotIt.isVisible()) await gotIt.click();
  await confidence.click();
}
