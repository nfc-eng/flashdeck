import fs from "node:fs";

import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

test.use({
  viewport: { width: 393, height: 852 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 3,
});

test("creates a collection, adds a card, imports JSON, and studies", async ({
  page,
}) => {
  await page.goto("/");
  await shot(page, "01-home");
  await page.getByRole("link", { name: "New collection" }).click();
  await shot(page, "02-new-collection");
  await page.getByLabel("Name").fill("Spanish verbs");
  await page.getByRole("button", { name: "Create" }).click();
  await expect(page.getByRole("heading", { name: "Spanish verbs" })).toBeVisible();
  await expect(page.getByTestId("collection-counts")).toHaveText(
    "0 cards, done for today",
  );
  await expect(page.getByTestId("study")).toHaveCount(0);
  await shot(page, "03-empty-collection");
  await expectTargets(page);

  await page.getByTestId("add-card").click();
  await expect(page.getByRole("heading", { name: "Add a card" })).toBeVisible();
  await shot(page, "04-add-card");
  await expectTargets(page);
  await page.getByLabel("Front").fill("ir");
  await page.getByLabel("Front").press("Enter");
  await expect(page.getByLabel("Back")).toBeFocused();
  await page.getByLabel("Back").fill("to go");
  await page.getByLabel("Back").press("Enter");
  await expect(page.getByText("Saved.")).toBeVisible();
  await expect(page.getByLabel("Front")).toBeFocused();
  await expect(page.getByLabel("Front")).toHaveValue("");
  await page.getByRole("link", { name: "Back to collection" }).click();
  await expect(page.getByTestId("collection-counts")).toHaveText("1 card, 1 to study");
  await expect(page.getByTestId("card-list")).toContainText("to go");
  await shot(page, "05-collection-with-card");

  await page.getByTestId("import").click();
  await expect(page.getByRole("heading", { name: "Import" })).toBeVisible();
  await page.getByTestId("import-paste").fill('[{"front":"ser"}]');
  await expect(page.getByTestId("import-issue")).toHaveText("Row 1: Needs a back.");
  await shot(page, "06-import-invalid");
  await expectTargets(page);
  await expect(page.getByTestId("import-commit")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Add \d+ cards?/u })).toHaveCount(0);

  const valid = [
    '{"front":"ser","back":"to be"}',
    '{"term":"estar","definition":"to be located"}',
    '{"question":"tener","answer":"to have"}',
  ].join(",");
  await page.getByTestId("import-paste").fill(`[${valid}]`);
  await expect(page.getByTestId("import-preview")).toContainText("estar");
  await expect(page.getByTestId("import-issue")).toHaveCount(0);
  await shot(page, "07-import-valid");
  await page.getByTestId("import-commit").click();
  await expect(page.getByTestId("collection-counts")).toHaveText("4 cards, 4 to study");
  await shot(page, "08-collection-ready");
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Spanish verbs/u })).toBeVisible();
  await shot(page, "10-home-list");
  await page.getByRole("link", { name: /Spanish verbs/u }).click();
  const axe = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
  expect(axe.violations).toEqual([]);
  await expectTargets(page);

  await page.getByTestId("study").click();
  await expect(page.getByTestId("card")).toBeVisible();
  await shot(page, "09-study");
});

async function expectTargets(page: Page) {
  const taps = page.locator("[data-tap]");
  await expect(taps.first()).toBeVisible();
  const count = await taps.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    const target = taps.nth(index);
    await expect(target).toBeVisible();
    const box = await target.boundingBox();
    const label = (await target.innerText()).replaceAll(/\s+/gu, " ");
    expect(box?.height ?? 0, label).toBeGreaterThanOrEqual(44);
    expect(box?.width ?? 0, label).toBeGreaterThanOrEqual(44);
  }
}

async function shot(page: Page, name: string) {
  const dir = process.env.FLASHDECK_SHOTS;
  if (!dir) return;
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
}
