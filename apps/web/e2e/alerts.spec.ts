import { expect, test } from "@playwright/test";

test("a blank collection name is announced", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/new");
  await page.getByLabel("Name").fill("   ");
  await page.getByRole("button", { name: "Create" }).click();
  await expect(page.locator("p[role='alert']")).toHaveText("Name the collection.");
});

test("a failed card save is announced and Saved is not an alert", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const created = await page.request.post("/api/collections", {
    data: { title: "Alerts" },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  await page.goto(`/c/${body.id}/add`);
  await page.getByLabel("Front").fill("ir");
  await page.getByLabel("Back").fill("to go");
  await page.getByTestId("save-card").click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await expect(page.locator("p[role='alert']")).toHaveCount(0);
  await page.route("**/api/collections/*/cards", (route) =>
    route.fulfill({ status: 500, contentType: "application/json", body: "{}" }),
  );
  await page.getByLabel("Front").fill("ser");
  await page.getByLabel("Back").fill("to be");
  await page.getByTestId("save-card").click();
  await expect(page.locator("p[role='alert']")).toHaveText("Could not save that card.");
});

test("an import row error is announced", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const created = await page.request.post("/api/collections", {
    data: { title: "Rows" },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  await page.goto(`/c/${body.id}/import`);
  await page.getByTestId("import-paste").fill("only-front");
  await expect(page.locator("p[role='alert']")).toHaveText(
    "1 row needs a front and a back. It will be skipped.",
  );
  await expect(page.getByTestId("import-issue")).toContainText("no back");
});
