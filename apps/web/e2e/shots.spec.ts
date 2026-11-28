import { expect, test, type Page } from "@playwright/test";

const dir = process.env.SHOTS_DIR;

test.beforeEach(() => {
  test.skip(!dir, "set SHOTS_DIR to save screenshots");
});

test("empty, new, and error states", async ({ page }) => {
  if (!dir) return;
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await save(page, scheme, "home-empty", "/");
    await save(page, scheme, "new", "/new");
    await page.getByTestId("paste").fill("library\ta room of books");
    await expect(page.getByText("1 card ready")).toBeVisible();
    await page.screenshot({ path: `${dir}/new-preview-${scheme}.png`, fullPage: true });
    await failSave(page, scheme);
    await save(page, scheme, "link-missing", "/d/missing");
    await save(page, scheme, "stats-empty", "/measure");
  }
});

test("study ask, rating, and a kept swipe tint", async ({ page }) => {
  if (!dir) return;
  await page.goto("/");
  await page.getByRole("button", { name: "JavaScript gotchas" }).click();
  await expect(page.getByTestId("card")).toBeVisible();
  await page.screenshot({ path: `${dir}/study-ask-light.png`, fullPage: true });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.screenshot({ path: `${dir}/study-ask-dark.png`, fullPage: true });
  await page.getByTestId("lock-answer").click();
  await expect(page.getByTestId("confidence-4")).toBeVisible();
  await page.screenshot({ path: `${dir}/study-rating-dark.png`, fullPage: true });
  await page.emulateMedia({ colorScheme: "light" });
  await page.screenshot({ path: `${dir}/study-rating-light.png`, fullPage: true });
  await page.setViewportSize({ width: 360, height: 640 });
  await page.screenshot({ path: `${dir}/study-rating-360-light.png`, fullPage: true });
});

test("a text card keeps the swipe tint", async ({ page }) => {
  if (!dir) return;
  await page.goto("/new");
  await page.getByTestId("paste").fill("tide\tthe rise and fall of the sea");
  await page.getByLabel("Deck title").fill("Shore");
  await page.getByTestId("done").click();
  await expect(page.getByTestId("card")).toBeVisible();
  const url = new URL(page.url());
  url.searchParams.set("face", "reverse");
  await page.goto(url.toString());
  await page.getByTestId("show-answer").click();
  await page.getByTestId("got-it").click();
  await expect(page.getByTestId("confidence-1")).toBeVisible();
  await page.screenshot({ path: `${dir}/study-swipe-light.png`, fullPage: true });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.screenshot({ path: `${dir}/study-swipe-dark.png`, fullPage: true });
  await page.goto("/");
  await page.screenshot({ path: `${dir}/home-populated-dark.png`, fullPage: true });
  await page.emulateMedia({ colorScheme: "light" });
  await page.screenshot({ path: `${dir}/home-populated-light.png`, fullPage: true });
});

async function save(page: Page, scheme: string, name: string, path: string) {
  await page.goto(path);
  if (path === "/")
    await expect(page.getByRole("heading", { name: "No decks yet" })).toBeVisible();
  await page.screenshot({ path: `${dir}/${name}-${scheme}.png`, fullPage: true });
}

async function failSave(page: Page, scheme: string) {
  await page.route("**/api/decks", (route) =>
    route.fulfill({ status: 500, body: "{}" }),
  );
  await page.getByTestId("done").click();
  await expect(page.getByText("We couldn’t save your deck.")).toBeVisible();
  await page.screenshot({ path: `${dir}/new-error-${scheme}.png`, fullPage: true });
  await page.unroute("**/api/decks");
}
