import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

test("studies a code card with confidence before the output", async ({ page }) => {
  const seeded = await page.request.post("/api/seed");
  expect(seeded.ok()).toBeTruthy();
  const seededBody = (await seeded.json()) as { deckId?: string };
  await page.goto(`/study/${seededBody.deckId}?face=predict-output`);
  await expect(page.getByTestId("card")).toBeVisible();
  await expect(page.getByTestId("answer")).toHaveCount(0);
  await page.getByTestId("prediction").fill("12");
  await page.getByTestId("lock-answer").click();
  await expect(page.getByTestId("answer")).toHaveCount(0);
  await expect(page.getByTestId("confidence-4")).toBeVisible();
  await expect(page.getByText("Your answer: 12")).toBeVisible();
  const light = await new AxeBuilder({ page }).analyze();
  expect(light.violations).toEqual([]);
  await page.emulateMedia({ colorScheme: "dark" });
  const dark = await new AxeBuilder({ page }).analyze();
  expect(dark.violations).toEqual([]);
  await page.emulateMedia({ colorScheme: "light" });
  await page.getByTestId("confidence-4").click();
  await expect(page.getByTestId("answer")).toBeVisible();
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
  await page.goto(`/d/${body.code}?face=reverse`);
  await expect(page.getByTestId("card")).toBeVisible();
  const share = page.url();
  const fresh = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const visitor = await fresh.newPage();
  await visitor.goto(share);
  const card = visitor.getByTestId("card");
  await expect(card).toBeVisible();
  await expect(card).toContainText(/library|room|cat|animal/iu);
  await visitor.getByTestId("show-answer").click();
  await visitor.getByTestId("got-it").click();
  await visitor.getByTestId("confidence-4").click();
  await visitor.getByTestId("undo").click();
  await expect(card).toBeVisible();
  await expect(visitor.getByTestId("share")).toBeVisible();
  await fresh.close();
});

test("a failed save keeps the name and says so", async ({ page }) => {
  await page.route("**/api/collections", (route) =>
    route.fulfill({ status: 500, body: "{}" }),
  );
  await page.goto("/new");
  await page.getByLabel("Name").fill("Shore");
  await page.getByRole("button", { name: "Create" }).click();
  await expect(page.getByText("We couldn’t save it.")).toBeVisible();
  await expect(page.getByLabel("Name")).toHaveValue("Shore");
});

test("a pending swipe keeps its tint on the rating step", async ({ page }) => {
  await openReverse(page, "tide\tthe rise and fall of the sea\nwave\ta moving ridge");
  await page.getByTestId("got-it").click();
  await expect(page.getByTestId("card")).toHaveClass(/bg-good-bg/u);
  await expect(page.getByTestId("swipe-chip")).toContainText("Got it");
  await expect(page.getByTestId("confidence-4")).toBeVisible();
  await expect(page.locator(".stack")).toHaveAttribute("data-stack", "1");
});

test("a right swipe stays inside the viewport", async ({ page }) => {
  await openReverse(page, "tide\tthe rise and fall of the sea");
  const stage = page.getByTestId("stage");
  const box = await stage.boundingBox();
  if (!box) throw new Error("stage missing");
  await page.mouse.move(box.x + 24, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 114, box.y + box.height / 2, { steps: 8 });
  const fit = await page.evaluate(() => {
    const root = document.documentElement;
    const chip = document.querySelector("[data-testid=swipe-chip]");
    return {
      scroll: root.scrollWidth,
      client: root.clientWidth,
      left: chip?.getBoundingClientRect().left ?? 9999,
      inner: window.innerWidth,
    };
  });
  expect(fit.scroll).toBe(fit.client);
  expect(fit.left).toBeLessThan(fit.inner);
  await page.mouse.up();
  await expect(page.getByTestId("confidence-4")).toBeVisible();
});

async function openReverse(page: Page, text: string) {
  const created = await page.request.post("/api/collections", {
    data: { title: "Shore" },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  const imported = await page.request.post(`/api/collections/${body.id}/import`, {
    data: { text },
  });
  expect(imported.ok()).toBeTruthy();
  await page.goto(`/study/${body.id}?face=reverse`);
  await expect(page.getByTestId("show-answer")).toBeVisible();
  await page.getByTestId("show-answer").click();
}
