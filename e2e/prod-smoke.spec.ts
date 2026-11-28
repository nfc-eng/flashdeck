import fs from "node:fs";
import path from "node:path";

import { devices, expect, test, type Browser, type Page } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "https://flashdeck-nfc-engs-projects.vercel.app";
const STAMP = new Date().toISOString().replaceAll(/[:.]/gu, "-");
const OUT = process.env.SMOKE_DIR ?? path.join("/workspace/flashdeck-smoke", STAMP);
const phone = { ...devices["iPhone 15"] };
const CARDS = [
  ["tide", "the rise and fall of the sea"],
  ["ember", "a glowing piece of coal"],
  ["quill", "a pen made from a feather"],
];

type Result = { step: string; ok: boolean; shot?: string; error?: string };
const results: Result[] = [];
let shotIndex = 0;

async function shot(page: Page, name: string): Promise<string> {
  fs.mkdirSync(OUT, { recursive: true });
  const file = path.join(OUT, `${String(++shotIndex).padStart(2, "0")}-${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  return file;
}

async function step(page: Page, name: string, run: () => Promise<void>) {
  try {
    await run();
    results.push({ step: name, ok: true, shot: await shot(page, name) });
  } catch (error) {
    const message =
      error instanceof Error ? (error.message.split("\n").at(0) ?? "") : String(error);
    results.push({
      step: name,
      ok: false,
      error: message,
      shot: await shot(page, `${name}-FAIL`),
    });
  }
}

async function rateOneCard(page: Page) {
  const show = page.getByTestId("show-answer");
  if (await show.count()) {
    await show.click();
    await page.getByTestId("got-it").click();
  } else if (await page.getByTestId("choice").count()) {
    await page.getByTestId("choice").first().click();
  }
  await page.getByTestId("confidence-4").click();
}

async function createDeck(page: Page): Promise<string | null> {
  await page.goto(`${BASE}/new`);
  await page.getByLabel("Deck title").fill("Smoke deck");
  await page.getByTestId("paste").fill(CARDS.map((c) => c.join("\t")).join("\n"));
  await expect(page.getByLabel(`Term ${CARDS[2]?.[0]}`)).toHaveValue(
    CARDS[2]?.[0] ?? "",
  );
  await shot(page, "new-filled");
  await page.getByTestId("done").click();
  await page.waitForURL(/\/(d|study)\//u, { timeout: 15_000 });
  return page.url();
}

async function reachCard(page: Page) {
  await expect(page.getByTestId("card")).toBeVisible({ timeout: 15_000 });
}

async function checkApi(browser: Browser, code: string) {
  const ctx = await browser.newContext(phone);
  const health = await ctx.request.get(`${BASE}/api/health`);
  const og = await ctx.request.get(`${BASE}/d/${code}/opengraph-image`);
  const healthBody = await health.text();
  await ctx.close();
  return { health: health.status(), healthBody, og: og.status() };
}

test("prod smoke: create, share, study, persist, list", async ({ browser }) => {
  test.setTimeout(180_000);
  const context = await browser.newContext(phone);
  const page = await context.newPage();
  let landed = "";
  let code = "";

  await step(page, "create-deck-tap-done", async () => {
    landed = (await createDeck(page)) ?? "";
    expect(landed).toMatch(/\/(d|study)\//u);
    code = landed.match(/\/d\/([^/?#]+)/u)?.[1] ?? "";
  });
  await step(page, "landing-shows-card", async () => {
    await reachCard(page);
    await expect(page.getByTestId("card")).toContainText(
      /tide|ember|quill|sea|coal|feather/iu,
    );
  });

  const share = code ? `${BASE}/d/${code}` : landed;
  await step(page, "share-link-fresh-context", async () => {
    const fresh = await browser.newContext(phone);
    const visitor = await fresh.newPage();
    try {
      await visitor.goto(share);
      await reachCard(visitor);
      await expect(visitor.locator("body")).not.toContainText("does not match a deck");
      await shot(visitor, "share-visitor");
    } finally {
      await fresh.close();
    }
  });

  await step(page, "open-study", async () => {
    const link = page.getByRole("link", { name: /study/iu });
    if (await link.count()) await link.first().click();
    await reachCard(page);
  });
  await step(page, "rate-one-card", async () => {
    await rateOneCard(page);
  });

  await step(page, "reload-state-persisted", async () => {
    await page.reload();
    await reachCard(page);
    await expect(page.locator("body")).not.toContainText("does not match a deck");
    await expect(page.getByText(/1 of 2/u)).toBeVisible();
    await expect(page.getByTestId("card")).not.toContainText("tide");
  });

  await step(page, "home-lists-deck", async () => {
    await page.goto(BASE);
    await expect(page.getByRole("link", { name: "Smoke deck" }).first()).toBeVisible();
  });

  const api = await checkApi(browser, code);
  results.push(
    {
      step: "api-health",
      ok: api.health === 200,
      error: `${api.health} ${api.healthBody.slice(0, 120)}`,
    },
    {
      step: "opengraph-image",
      ok: api.og === 200,
      error: `status ${api.og}`,
    },
  );

  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, "results.json"), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  await context.close();
  expect(results.filter((r) => !r.ok)).toEqual([]);
});
