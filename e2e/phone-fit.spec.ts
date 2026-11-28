import fs from "node:fs";
import path from "node:path";

import { expect, test, type Page } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "https://flashdeck-nfc-engs-projects.vercel.app";
const OUT = process.env.SMOKE_DIR ?? path.join("smoke-out");
const views = [
  { width: 390, height: 844 },
  { width: 430, height: 932 },
] as const;

type Note = { step: string; ok: boolean; error?: string };

for (const view of views) {
  test(`phone ${view.width}x${view.height}`, async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: view.width, height: view.height },
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    const notes: Note[] = [];
    let code = "";
    await record(notes, "home", async () => {
      await page.goto(BASE);
      await fits(page);
    });
    await record(notes, "study", async () => {
      code = await createDeck(page);
      await expect(page.getByTestId("card")).toBeVisible();
      await fits(page);
    });
    await record(notes, "collection", async () => {
      await page.goto(BASE);
      await expect(
        page.getByRole("link", { name: "Phone deck" }).first(),
      ).toBeVisible();
      await fits(page);
    });
    await record(notes, "api-health", async () => {
      expect((await context.request.get(`${BASE}/api/health`)).status()).toBe(200);
    });
    await record(notes, "opengraph-image", async () => {
      const image = await context.request.get(`${BASE}/d/${code}/opengraph-image`);
      expect(image.status()).toBe(200);
      expect(image.headers()["content-type"] ?? "").toContain("image/png");
    });
    writeNotes(view.width, notes);
    await context.close();
    expect(notes.filter((row) => !row.ok)).toEqual([]);
  });
}

async function record(notes: Note[], name: string, run: () => Promise<void>) {
  try {
    await run();
    notes.push({ step: name, ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? (error.message.split("\n").at(0) ?? "") : String(error);
    notes.push({ step: name, ok: false, error: message });
  }
}

async function createDeck(page: Page): Promise<string> {
  await page.goto(`${BASE}/new`);
  await page.getByLabel("Deck title").fill("Phone deck");
  await page.getByTestId("paste").fill("tide\tthe rise and fall of the sea");
  await page.getByTestId("done").click();
  await page.waitForURL(/\/(d|study)\//u, { timeout: 15_000 });
  return page.url().match(/\/d\/([^/?#]+)/u)?.[1] ?? "";
}

async function fits(page: Page): Promise<void> {
  const problems = await page.evaluate(pageOverflow);
  expect(problems).toEqual([]);
}

function pageOverflow(): string[] {
  const width = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth <= width + 1) return [];
  return [`scroll ${document.documentElement.scrollWidth}>${width}`];
}

function writeNotes(width: number, notes: Note[]): void {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(
    path.join(OUT, `phone-${width}.json`),
    JSON.stringify(notes, null, 2),
  );
}
