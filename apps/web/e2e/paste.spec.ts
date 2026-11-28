import { expect, test } from "@playwright/test";

test("given a header row, when the deck is saved, then the header is not a card", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/new");
  await page
    .getByTestId("paste")
    .fill("front,back\ntide,the sea\nember,a coal\nquill,a pen\nink,a stain");
  await expect(page.getByLabel("Term front")).toHaveCount(0);
  await expect(page.getByLabel("Term tide")).toBeVisible();
  await page.getByLabel("Deck title").fill("Heads");
  await page.getByTestId("done").click();
  await expect(page.getByText("1 of 4", { exact: true })).toBeVisible();
  await expect(page.getByTestId("card")).not.toContainText(/^front$/u);
});

test("given a term and definition header, when the deck is saved, then it is not a card", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/new");
  await page.getByTestId("paste").fill("term,definition\ntide,the sea\nember,a coal");
  await expect(page.getByLabel("Term term")).toHaveCount(0);
  await page.getByLabel("Deck title").fill("Terms");
  await page.getByTestId("done").click();
  await expect(page.getByText("1 of 2", { exact: true })).toBeVisible();
});

test("given a JSON array of 3 cards, when you paste it, then 3 cards preview", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/new");
  await page.getByTestId("paste").fill(
    JSON.stringify([
      { front: "tide", back: "the sea" },
      { front: "ember", back: "a coal" },
      { front: "quill", back: "a pen" },
    ]),
  );
  await expect(page.getByLabel("Term tide")).toBeVisible();
  await expect(page.getByLabel("Term ember")).toBeVisible();
  await expect(page.getByLabel("Term quill")).toBeVisible();
  const definition = page.getByLabel("Definition the sea");
  const widths = await definition.evaluate((element) => ({
    box: element.getBoundingClientRect().width,
    parent: element.parentElement?.getBoundingClientRect().width ?? 0,
  }));
  expect(widths.box).toBeLessThanOrEqual(widths.parent + 1);
  const pageWidth = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(pageWidth.scroll).toBeLessThanOrEqual(pageWidth.client);
});

test("given a row with no back, when you paste it, then the skip notice hides the row", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/new");
  await page.getByTestId("paste").fill("tide,the sea\ntener,\nember,a coal");
  const notice = page.getByTestId("skip-notice");
  await expect(notice).toHaveText(
    "1 row needs a front and a back. It will be skipped.",
  );
  await expect(notice).toHaveAttribute("aria-live", "polite");
  await expect(notice).not.toContainText("tener");
  await expect(page.getByText(/Skipped:/u)).toHaveCount(0);
});

test("given an empty paste, when /new opens, then the helper names the formats", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/new");
  await expect(
    page.getByText("One card per line: front, back. JSON or CSV works too."),
  ).toBeVisible();
});
