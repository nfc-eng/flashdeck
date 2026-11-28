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
  await visitor.goto(`${share}?face=pick-one`);
  const card = visitor.getByTestId("card");
  await expect(card).toBeVisible();
  await expect(card).toContainText(/library|room|cat|animal/iu);
  await expect(visitor.getByTestId("choice").first()).toBeVisible();
  await expect(visitor.getByTestId("undo")).toHaveCount(0);
  await rateOnce(visitor);
  await expect(visitor.getByTestId("undo")).toBeEnabled();
  await visitor.getByTestId("undo").click();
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

test("a requeued miss moves the counter to 2 of 3", async ({ page }) => {
  const created = await page.request.post("/api/collections", {
    data: { title: "Count" },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  const imported = await page.request.post(`/api/collections/${body.id}/import`, {
    data: { text: "tide - the sea\ncat - a small animal" },
  });
  expect(imported.ok()).toBeTruthy();
  await page.goto(`/study/${body.id}?face=original`);
  await expect(page.getByText("1 of 2", { exact: true })).toBeVisible();
  await page.getByTestId("show-answer").click();
  await page.getByTestId("miss").click();
  await page.getByTestId("confidence-4").click();
  await expect(page.getByText("2 of 3", { exact: true })).toBeVisible();
});

test("given one rated card, when the page reloads, then the count stays on the next card", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const created = await page.request.post("/api/collections", {
    data: { title: "Place" },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  const imported = await page.request.post(`/api/collections/${body.id}/import`, {
    data: {
      text: "tide - the sea\nember - a coal\nquill - a pen\nink - a stain\ncoal - a rock",
    },
  });
  expect(imported.ok()).toBeTruthy();
  await page.goto(`/study/${body.id}?face=original`);
  await expect(page.getByText("1 of 5", { exact: true })).toBeVisible();
  const first = (await page.locator("[data-testid=card] h1").innerText()).trim();
  await page.getByTestId("show-answer").click();
  await page.getByTestId("got-it").click();
  const posted = page.waitForResponse(
    (response) =>
      response.url().includes("/api/reviews") && response.request().method() === "POST",
  );
  await page.getByTestId("confidence-4").click();
  await posted;
  await expect(page.getByText("2 of 5", { exact: true })).toBeVisible();
  const next = (await page.locator("[data-testid=card] h1").innerText()).trim();
  expect(next).not.toBe(first);
  await page.waitForFunction(() =>
    Object.keys(sessionStorage).some((key) => {
      const raw = sessionStorage.getItem(key);
      return (
        key.startsWith("flashdeck-session:") && Boolean(raw?.includes('"reviewed":1'))
      );
    }),
  );
  await page.reload();
  await expect(page.getByText("2 of 5", { exact: true })).toBeVisible();
  await expect(page.locator("[data-testid=card] h1")).toHaveText(next);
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
