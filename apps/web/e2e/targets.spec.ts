import { expect, test } from "@playwright/test";

test("dock controls are at least 44px", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "JavaScript gotchas" }).click();
  await page.getByTestId("prediction").fill("12");
  await page.getByTestId("lock-answer").click();
  const buttons = page.locator("[data-dock] button");
  const count = await buttons.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    const box = await buttons.nth(index).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
  }
});
