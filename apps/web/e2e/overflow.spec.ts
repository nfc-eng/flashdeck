import { expect, test, type Page } from "@playwright/test";

// A clipped descendant counts only up to its scrollport. Half a pixel is rounding.
const widths = [320, 360, 390, 430] as const;

test.describe("mobile study width", () => {
  test.describe.configure({ timeout: 180_000 });

  for (const width of widths) {
    for (const scheme of ["light", "dark"] as const) {
      test(`study fits ${width}px ${scheme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.setExtraHTTPHeaders({ "x-fd-device": `width-${width}-${scheme}` });
        await page.setViewportSize({ width, height: width >= 390 ? 844 : 640 });
        await openDecimal(page);
        await expect(page.getByTestId("prediction")).toBeVisible();
        await expect(page.getByTestId("lock-answer")).toBeVisible();
        await expectWithin(page);
        await lockWrong(page);
        await expect(
          page.getByText(/Not quite|You were sure, and the answer was different/u),
        ).toBeVisible();
        await expectWithin(page);
        const deck = await textDeck(page);
        await openFace(page, deck, "original");
        await expect(
          page.getByRole("heading", { name: /^(library|cat)$/u }),
        ).toBeVisible();
        await expect(page.getByTestId("show-answer")).toBeVisible();
        await expectWithin(page);
        await openFace(page, deck, "pick-one");
        await expect(page.getByTestId("choice").first()).toBeVisible();
        await expectWithin(page);
        await openFace(page, deck, "cloze");
        await expect(page.getByRole("heading", { name: /____/u })).toBeVisible();
        await expect(page.getByTestId("show-answer")).toBeVisible();
        await expectWithin(page);
      });
    }
  }
});

async function openDecimal(page: Page): Promise<void> {
  const seeded = await page.request.post("/api/seed");
  expect(seeded.ok()).toBeTruthy();
  const body = (await seeded.json()) as { deckId?: string };
  if (!body.deckId) throw new Error("seed missing");
  for (let attempt = 0; attempt < 8; attempt += 1) {
    await page.goto(`/study/${body.deckId}?face=predict-output`);
    await expect(page.getByTestId("card")).toBeVisible();
    if (await seekDecimal(page)) return;
  }
  throw new Error("Decimal equality was not dealt");
}

async function seekDecimal(page: Page): Promise<boolean> {
  for (let step = 0; step < 24; step += 1) {
    const heading = page.locator("[data-card] h1");
    const title = (await heading.count()) > 0 ? (await heading.innerText()).trim() : "";
    if (title === "Decimal equality") return true;
    if (!(await skipCard(page))) return false;
  }
  return false;
}

async function skipCard(page: Page): Promise<boolean> {
  const keep = page.getByRole("button", { name: "Keep going" });
  if (await keep.isVisible()) {
    await keep.click();
    await expect(page.getByTestId("card")).toBeVisible();
    return true;
  }
  const next = page.getByTestId("next-card");
  if (await next.isVisible()) return advance(page);
  if (!(await reveal(page))) return false;
  await page.getByTestId("confidence-1").click();
  return advance(page);
}

async function reveal(page: Page): Promise<boolean> {
  const prediction = page.getByTestId("prediction");
  if (await prediction.isVisible()) {
    await prediction.fill("nope");
    await page.getByTestId("lock-answer").click();
    return true;
  }
  const show = page.getByTestId("show-answer");
  if (await show.isVisible()) {
    await show.click();
    await page.getByTestId("miss").click();
    return true;
  }
  const choice = page.getByTestId("choice").first();
  if (await choice.isVisible()) {
    await choice.click();
    return true;
  }
  return false;
}

async function advance(page: Page): Promise<boolean> {
  const clicked = await page
    .getByTestId("next-card")
    .click({ force: true, timeout: 3000 })
    .then(() => true)
    .catch(() => false);
  if (!clicked) return false;
  return landed(page);
}

async function landed(page: Page): Promise<boolean> {
  const card = page.getByTestId("card");
  const keep = page.getByRole("button", { name: "Keep going" });
  const done = page.getByRole("heading", {
    name: /Done for today|Round done|Nothing due|That's all for today/u,
  });
  await expect(card.or(keep).or(done)).toBeVisible();
  if (await page.getByRole("heading", { name: "Done for today" }).isVisible())
    return false;
  if (await keep.isVisible()) {
    await keep.click();
    await expect(card).toBeVisible();
  }
  return true;
}

async function lockWrong(page: Page): Promise<void> {
  await page.getByTestId("prediction").fill("true");
  await page.getByTestId("lock-answer").click();
  await page.getByTestId("confidence-4").click();
}

async function textDeck(page: Page): Promise<string> {
  await page.goto("/new");
  await page.getByTestId("paste").fill("library\ta room of books\ncat\ta small animal");
  await page.getByLabel("Deck title").fill("Animals");
  await page.getByTestId("done").click();
  await expect(page.getByTestId("card")).toBeVisible();
  return page.url().split("?")[0] ?? page.url();
}

async function openFace(page: Page, deck: string, face: string): Promise<void> {
  await page.goto(`${deck}?face=${face}`);
  await expect(page.getByTestId("card")).toBeVisible();
}

async function expectWithin(page: Page): Promise<void> {
  const fit = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
  }));
  expect(fit.scroll).toBeLessThanOrEqual(fit.inner);
  await expectFits(page);
}

async function expectFits(page: Page): Promise<void> {
  const problems = await page.evaluate(overflowing);
  expect(problems).toEqual([]);
}

function overflowing(): string[] {
  const width = document.documentElement.clientWidth;
  const problems: string[] = [];
  if (document.documentElement.scrollWidth > width) {
    problems.push(`scroll ${document.documentElement.scrollWidth}>${width}`);
  }
  for (const el of Array.from(document.querySelectorAll("body *"))) {
    const problem = edge(el);
    if (problem) problems.push(problem);
  }
  return problems.slice(0, 12);

  function edge(el: Element): string | null {
    const style = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    if (style.display === "none" || style.visibility === "hidden") return null;
    if (box.width < 1 || box.height < 1) return null;
    let right = box.right;
    let node = el.parentElement;
    while (node) {
      const overflow = getComputedStyle(node).overflowX;
      if (overflow !== "visible") {
        right = Math.min(right, node.getBoundingClientRect().right);
      }
      node = node.parentElement;
    }
    if (right <= width + 0.5) return null;
    const named = el instanceof HTMLElement ? el.dataset.testid : "";
    return `${named || el.tagName.toLowerCase()} ${Math.round(right)}>${width}`;
  }
}
