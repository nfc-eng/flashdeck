import { expect, test, type Page } from "@playwright/test";

// A clipped descendant counts only up to its scrollport. Half a pixel is rounding.
const widths = [320, 360, 390, 430] as const;
const term = "P".repeat(64);
const kept = "K".repeat(60);
const answer = "A".repeat(72);
const title = "T".repeat(64);
const typed = "Q".repeat(64);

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

test.describe("long text on every face", () => {
  test.describe.configure({ timeout: 120_000 });

  for (const width of [390, 430] as const) {
    test(`wraps at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 932 });
      const deck = await longDeck(page);
      await page.goto("/");
      await expect(page.getByTitle(title)).toBeVisible();
      await expectWithin(page);
      await visitFaces(page, deck);
      await typeLong(page, typed);
    });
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
    const titleText =
      (await heading.count()) > 0 ? (await heading.innerText()).trim() : "";
    if (titleText === "Decimal equality") return true;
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
  return studyDeck(page, "Animals", "library\ta room of books\ncat\ta small animal");
}

async function longDeck(page: Page): Promise<string> {
  const first = `${term}1\t${kept}1 ${answer}1`;
  const second = `${term}2\t${kept}2 ${answer}2`;
  return studyDeck(page, title, `${first}\n${second}`);
}

async function studyDeck(page: Page, name: string, text: string): Promise<string> {
  const created = await page.request.post("/api/collections", {
    data: { title: name },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  const imported = await page.request.post(`/api/collections/${body.id}/import`, {
    data: { text },
  });
  expect(imported.ok()).toBeTruthy();
  return `/study/${body.id}`;
}

async function openFace(page: Page, deck: string, face: string): Promise<void> {
  await page.goto(`${deck}?face=${face}`);
  await expect(page.getByTestId("card")).toBeVisible();
}

async function visitFaces(page: Page, deck: string): Promise<void> {
  await openWrapped(page, deck, "original", term);
  await revealWrapped(page, answer);
  await openWrapped(page, deck, "reverse", answer);
  await revealWrapped(page, term);
  await openWrapped(page, deck, "cloze", kept);
  await revealWrapped(page, answer);
  await openWrapped(page, deck, "pick-one", answer);
}

async function openWrapped(page: Page, deck: string, face: string, needle: string) {
  await page.goto(`${deck}?face=${face}`);
  await expect(page.getByTestId("card")).toBeVisible();
  await expectWrapped(page, needle);
}

async function revealWrapped(page: Page, needle: string): Promise<void> {
  await page.getByTestId("show-answer").click();
  await expectWrapped(page, needle);
}

async function typeLong(page: Page, needle: string): Promise<void> {
  const seeded = await page.request.post("/api/seed");
  expect(seeded.ok()).toBeTruthy();
  const body = (await seeded.json()) as { deckId?: string };
  if (!body.deckId) throw new Error("seed missing");
  await page.goto(`/study/${body.deckId}?face=predict-output`);
  await expect(page.getByTestId("prediction")).toBeVisible();
  await page.getByTestId("prediction").fill(needle);
  await expectWrapped(page, needle);
}

async function expectWrapped(page: Page, needle: string): Promise<void> {
  await expectWithin(page);
  const clipped = await page.evaluate(holds, needle);
  expect(clipped).toBe("");
}

function holds(needle: string): string {
  const nodes = Array.from(document.querySelectorAll("h1, p, button, pre, textarea"));
  const found = nodes.filter((el) => {
    const text = el instanceof HTMLTextAreaElement ? el.value : (el.textContent ?? "");
    return text.includes(needle);
  });
  if (found.length === 0) return "missing text";
  for (const el of found) {
    if (el.scrollWidth > el.clientWidth + 1) return "clipped";
  }
  return "";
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
