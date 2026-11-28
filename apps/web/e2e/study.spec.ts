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
  if (await visitor.getByTestId("show-answer").count()) {
    await visitor.getByTestId("show-answer").click();
    await visitor.getByTestId("got-it").click();
  } else if (await visitor.getByTestId("choice").count()) {
    await visitor.getByTestId("choice").first().click();
  }
  await visitor.getByTestId("confidence-4").click();
  await visitor.getByTestId("undo").click();
  await expect(card).toBeVisible();
  await expect(visitor.getByTestId("share")).toBeVisible();
  await fresh.close();
});

test("a failed save keeps the cards and says so", async ({ page }) => {
  await page.route("**/api/decks", (route) =>
    route.fulfill({ status: 500, body: "{}" }),
  );
  await page.goto("/new");
  await page.getByTestId("paste").fill("library\ta room of books");
  await page.getByTestId("done").click();
  await expect(page.getByText("We couldn’t save your deck.")).toBeVisible();
  await expect(page.getByLabel("Term library")).toHaveValue("library");
});

test("a pending swipe keeps its tint on the rating step", async ({ page }) => {
  await page.goto("/new");
  await page
    .getByTestId("paste")
    .fill("tide\tthe rise and fall of the sea\nwave\ta moving ridge");
  await page.getByLabel("Deck title").fill("Shore");
  await openReverse(page);
  await page.getByTestId("got-it").click();
  await expect(page.getByTestId("card")).toHaveClass(/bg-good-bg/u);
  await expect(page.getByTestId("card")).toContainText("Got it");
  await expect(page.getByTestId("confidence-4")).toBeVisible();
  await expect(page.locator(".stack")).toHaveAttribute("data-stack", "1");
});

test("a right swipe opens the confidence strip", async ({ page }) => {
  await page.goto("/new");
  await page.getByTestId("paste").fill("tide\tthe rise and fall of the sea");
  await page.getByLabel("Deck title").fill("Shore");
  await openReverse(page);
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

async function openReverse(page: Page) {
  await page.getByTestId("done").click();
  await expect(page.getByTestId("card")).toBeVisible();
  const url = new URL(page.url());
  url.searchParams.set("face", "reverse");
  await page.goto(url.toString());
  await expect(page.getByTestId("show-answer")).toBeVisible();
  await page.getByTestId("show-answer").click();
}
