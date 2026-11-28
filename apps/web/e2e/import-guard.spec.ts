import { expect, test, type Page } from "@playwright/test";

test("a bad row stays on the preview and the good row can be added", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const id = await collection(page);
  await page.goto(`/c/${id}/import`);
  await page.getByTestId("import-paste").fill("cat - a small animal\nonly-front");
  await expect(page.getByTestId("import-issue")).toBeVisible();
  await expect(page.getByTestId("import-commit")).toBeEnabled();
  await expect(page.getByTestId("import-commit")).toHaveText("Add 1 card, skip 1");
  await expect(page.locator("p[role='alert']")).toContainText("front and a back");
});

test("a header row is not imported as a card", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const id = await collection(page);
  await page.goto(`/c/${id}/import`);
  await page.getByTestId("import-paste").fill("front,back\ncat,a small animal");
  await expect(page.getByTestId("import-preview")).toContainText("a small animal");
  await expect(page.getByTestId("import-preview")).not.toContainText("front");
  await expect(page.getByTestId("import-commit")).toHaveText("Add 1 card");
});

async function collection(page: Page): Promise<string> {
  const created = await page.request.post("/api/collections", {
    data: { title: "Paste" },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  return body.id;
}
