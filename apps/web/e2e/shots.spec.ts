import { expect, test, type Page } from "@playwright/test";

const dir = process.env.SHOTS_DIR;
const schemes = ["light", "dark"] as const;
const sizes = [
  { width: 390, height: 844, name: "390" },
  { width: 360, height: 640, name: "360" },
] as const;

test.beforeEach(() => {
  test.skip(!dir, "set SHOTS_DIR to save screenshots");
});

test("home, new, collection, and the rate step", async ({ page }) => {
  if (!dir) return;
  for (const size of sizes) {
    await page.setViewportSize({ width: size.width, height: size.height });
    for (const scheme of schemes) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      await expect(
        page.getByRole("heading", { name: "No collections yet" }),
      ).toBeVisible();
      await page.screenshot({ path: file(size.name, scheme, "home"), fullPage: true });
      await page.goto("/new");
      await expect(page.getByRole("heading", { name: "New collection" })).toBeVisible();
      await page.screenshot({ path: file(size.name, scheme, "new"), fullPage: true });
    }
  }
  const created = await page.request.post("/api/collections", {
    data: { title: "Spanish verbs" },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  await page.request.post(`/api/collections/${body.id}/cards`, {
    data: { front: "ir", back: "to go" },
  });
  for (const size of sizes) {
    await page.setViewportSize({ width: size.width, height: size.height });
    for (const scheme of schemes) {
      await page.emulateMedia({ colorScheme: scheme });
      await shootCollection(page, body.id, size.name, scheme);
    }
  }
});

async function shootCollection(page: Page, id: string, size: string, scheme: string) {
  await page.goto(`/c/${id}`);
  await expect(page.getByRole("heading", { name: "Spanish verbs" })).toBeVisible();
  await page.screenshot({ path: file(size, scheme, "collection"), fullPage: true });
  await page.goto(`/study/${id}?face=reverse`);
  await page.getByTestId("show-answer").click();
  await page.getByTestId("got-it").click();
  await expect(page.getByTestId("confidence-5")).toBeVisible();
  await page.screenshot({ path: file(size, scheme, "study-rate"), fullPage: true });
}

function file(size: string, scheme: string, name: string): string {
  return `${dir}/${name}-${scheme}-${size}.png`;
}
