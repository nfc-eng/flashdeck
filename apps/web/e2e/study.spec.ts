import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("studies a code card with confidence before the output", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "JavaScript gotchas" }).click();
  await expect(page.getByTestId("card")).toBeVisible();
  await expect(page.getByTestId("answer")).toHaveCount(0);
  await page.getByTestId("prediction").fill("12");
  await page.getByTestId("lock-answer").click();
  await expect(page.getByTestId("answer")).toHaveCount(0);
  await page.getByTestId("confidence-4").click();
  await expect(page.getByTestId("answer")).toHaveText("12");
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
  await expect(visitor.getByTestId("card")).toContainText("library");
  await visitor.getByTestId("show-answer").click();
  await visitor.getByTestId("got-it").click();
  await visitor.getByTestId("confidence-4").click();
  await visitor.getByTestId("undo").click();
  await expect(visitor.getByTestId("card")).toContainText("library");
  await fresh.close();
});
