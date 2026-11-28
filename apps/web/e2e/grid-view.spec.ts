import fs from "node:fs";

import { expect, test, type Page } from "@playwright/test";

const shots = "../../docs/product/ux/grid-port";

test("queued home, import, study, and a dead end fit the phone", async ({ page }) => {
  const id = await collection(page, "Spanish verbs", fourCards());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "4 to study" })).toBeVisible();
  await expect(page.getByTestId("home-study")).toBeVisible();
  await shot(page, "home-queued-390");
  await page.setViewportSize({ width: 360, height: 780 });
  await shot(page, "home-queued-360");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/c/${id}/import`);
  await page.getByTestId("import-paste").fill("owl\ta night bird\nonly-front");
  await expect(page.getByTestId("import-commit")).toHaveText("Add 1 card, skip 1");
  await expect(page.getByTestId("import-preview")).toContainText("01");
  await shot(page, "import-bad-390");
  await page.setViewportSize({ width: 360, height: 780 });
  await shot(page, "import-bad-360");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/study/${id}?face=original`);
  const undo = page.getByTestId("undo");
  await expect(undo).toBeHidden();
  const reserved = await undo.boundingBox();
  expect(reserved?.height ?? 0).toBeGreaterThanOrEqual(48);
  await expect(page.getByTestId("counter")).toBeVisible();
  await shot(page, "study-flip-390");
  await page.getByTestId("flip-card").click();
  await expect(page.getByTestId("answer")).toBeVisible();
  await shot(page, "study-flip-back-390");
  await page.setViewportSize({ width: 360, height: 780 });
  await shot(page, "study-flip-360");

  await fitsPickOne(page, id, { width: 390, height: 844, name: "study-pick-390" });
  await fitsPickOne(page, id, { width: 360, height: 780, name: "study-pick-360" });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/c/not-a-real-collection");
  await expect(
    page.getByRole("heading", { name: "This collection is not here." }),
  ).toBeVisible();
  await shot(page, "dead-end-390");
  await page.setViewportSize({ width: 360, height: 780 });
  await shot(page, "dead-end-360");
});

test("labels keep word spacing and zero letter spacing", async ({ page }) => {
  const id = await collection(page, "Spacing", fourCards());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const sublabel = await page.getByTestId("row-sublabel").first().evaluate(metrics);
  await page.goto(`/study/${id}?face=pick-one`);
  const option = await page.getByTestId("choice").first().evaluate(metrics);
  console.log(JSON.stringify({ option, sublabel }));
  expect(spaced(option)).toBe(true);
  expect(spaced(sublabel)).toBe(true);
});

test("a finished collection says the day is done", async ({ page }) => {
  const id = await collection(page, "Done verbs", "ir\tto go");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/study/${id}?face=original`);
  const saved = page.waitForResponse(
    (response) => response.url().includes("/api/reviews") && response.ok(),
  );
  await page.getByTestId("show-answer").click();
  await page.getByTestId("got-it").click();
  await page.getByTestId("confidence-5").click();
  await saved;
  await expect(page.getByRole("heading", { name: "Done for today" })).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Nothing due" })).toBeVisible();
  await expect(page.getByText("Cards come back on their schedule.")).toBeVisible();
  await expect(page.getByText("Done for today").first()).toBeVisible();
  await shot(page, "home-caught-up-390");
  await page.setViewportSize({ width: 360, height: 780 });
  await shot(page, "home-caught-up-360");
});

async function fitsPickOne(
  page: Page,
  id: string,
  view: { width: number; height: number; name: string },
): Promise<void> {
  await page.setViewportSize({ width: view.width, height: view.height });
  await page.goto(`/study/${id}?face=pick-one`);
  const choices = page.getByTestId("choice");
  await expect(choices).toHaveCount(4);
  const last = await choices.nth(3).boundingBox();
  expect((last?.y ?? 0) + (last?.height ?? 0)).toBeLessThanOrEqual(view.height);
  await shot(page, view.name);
}

async function collection(page: Page, title: string, text: string): Promise<string> {
  const created = await page.request.post("/api/collections", { data: { title } });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  const imported = await page.request.post(`/api/collections/${body.id}/import`, {
    data: { text },
  });
  expect(imported.ok()).toBeTruthy();
  return body.id;
}

function fourCards(): string {
  return [
    "cat\ta small animal",
    "bird\ta flying animal",
    "fish\ta swimming animal",
    "dog\ta loyal animal",
  ].join("\n");
}

function metrics(el: HTMLElement): TypeMetrics {
  const style = getComputedStyle(el);
  return {
    letterSpacing: style.letterSpacing,
    wordSpacing: style.wordSpacing,
    ligatures: style.fontVariantLigatures,
    fontSize: Number(style.fontSize.replace("px", "")),
  };
}

function spaced(read: TypeMetrics): boolean {
  const open = read.letterSpacing === "normal" || read.letterSpacing === "0px";
  const word = Number(read.wordSpacing.replace("px", ""));
  const expected = read.fontSize * 0.08;
  return open && Math.abs(word - expected) < 0.2;
}

type TypeMetrics = {
  letterSpacing: string;
  wordSpacing: string;
  ligatures: string;
  fontSize: number;
};

async function shot(page: Page, name: string): Promise<void> {
  fs.mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: `${shots}/${name}.png` });
}
