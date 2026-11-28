import { expect, test, type Page } from "@playwright/test";

// A clipped descendant counts only up to its scrollport. Half a pixel is rounding.
test.describe("mobile study width", () => {
  test.describe.configure({ timeout: 180_000 });

  for (const width of [390, 430]) {
    test(`study fits a ${width}px viewport`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await openDecimal(page);
      await expect(page.getByTestId("prediction")).toBeVisible();
      await expect(page.getByTestId("lock-answer")).toBeVisible();
      await expectFits(page);
      await lockWrong(page);
      await expect(
        page.getByText(/You were sure, and the answer was different/u),
      ).toBeVisible();
      await expectFits(page);
      const deck = await textDeck(page);
      await openFace(page, deck, "original");
      await expect(
        page.getByRole("heading", { name: /^(library|cat)$/u }),
      ).toBeVisible();
      await expect(page.getByTestId("show-answer")).toBeVisible();
      await expectFits(page);
      await openFace(page, deck, "pick-one");
      await expect(page.getByTestId("choice").first()).toBeVisible();
      await expectFits(page);
      await openFace(page, deck, "cloze");
      await expect(page.getByRole("heading", { name: /____/u })).toBeVisible();
      await expect(page.getByTestId("show-answer")).toBeVisible();
      await expectFits(page);
    });
  }
});

async function openDecimal(page: Page): Promise<void> {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    await page.goto("/");
    await page.getByRole("button", { name: "JavaScript gotchas" }).click();
    await expect(page.getByTestId("card")).toBeVisible();
    if (await seekDecimal(page)) return;
  }
  throw new Error("Decimal equality was not dealt");
}

async function seekDecimal(page: Page): Promise<boolean> {
  for (let step = 0; step < 20; step += 1) {
    const title = (await page.locator("[data-card] h1").innerText()).trim();
    if (title === "Decimal equality") return true;
    if (!(await skipCard(page))) return false;
  }
  return false;
}

async function skipCard(page: Page): Promise<boolean> {
  const prediction = page.getByTestId("prediction");
  if (!(await prediction.isVisible())) return false;
  await prediction.fill("nope");
  await page.getByTestId("lock-answer").click();
  await page.getByTestId("confidence-1").click();
  await page.getByTestId("next-card").click();
  return landed(page);
}

async function landed(page: Page): Promise<boolean> {
  const card = page.getByTestId("card");
  const keep = page.getByRole("button", { name: "Keep going" });
  const done = page.getByRole("heading", { name: "Done for today" });
  await expect(card.or(keep).or(done)).toBeVisible();
  if (await done.isVisible()) return false;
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
