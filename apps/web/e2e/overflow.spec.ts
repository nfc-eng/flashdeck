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
    const opener = page
      .getByRole("button", { name: "JavaScript gotchas" })
      .or(page.getByRole("link", { name: /JavaScript gotchas/u }));
    await opener.click();
    const card = page.getByTestId("card");
    const study = page.getByTestId("study");
    await expect(card.or(study)).toBeVisible();
    if (await study.isVisible()) {
      await study.click();
      await expect(card).toBeVisible();
    }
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
  const done = page.getByRole("heading", {
    name: /Done for today|Nothing due|That's all for today/u,
  });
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
  return studyDeck(page, "Animals", "library\ta room of books\ncat\ta small animal");
}

async function studyDeck(page: Page, title: string, text: string): Promise<string> {
  const created = await page.request.post("/api/collections", { data: { title } });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  const imported = await page.request.post(`/api/collections/${body.id}/import`, {
    data: { text },
  });
  expect(imported.ok()).toBeTruthy();
  const deck = `/study/${body.id}`;
  await page.goto(deck);
  await expect(page.getByTestId("card")).toBeVisible();
  return deck;
}

async function openFace(page: Page, deck: string, face: string): Promise<void> {
  await page.goto(`${deck}?face=${face}`);
  await expect(page.getByTestId("card")).toBeVisible();
}

const views = [
  { width: 390, height: 844 },
  { width: 430, height: 932 },
] as const;

const term = "P".repeat(64);
const kept = "K".repeat(60);
const answer = "A".repeat(72);
const title = "T".repeat(64);
const typed = "Q".repeat(64);

test.describe("long text on every face", () => {
  test.describe.configure({ timeout: 120_000 });

  for (const view of views) {
    test(`wraps at ${view.width}x${view.height}`, async ({ page }) => {
      await page.setViewportSize({ width: view.width, height: view.height });
      const deck = await longDeck(page);
      await page.goto("/");
      await expectWrapped(page, title);
      await visitFaces(page, deck);
      await typeLong(page, typed);
    });
  }
});

async function longDeck(page: Page): Promise<string> {
  const first = `${term}1\t${kept}1 ${answer}1`;
  const second = `${term}2\t${kept}2 ${answer}2`;
  return studyDeck(page, title, `${first}\n${second}`);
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

async function openWrapped(
  page: Page,
  deck: string,
  face: string,
  needle: string,
): Promise<void> {
  await page.goto(`${deck}?face=${face}`);
  await expect(page.getByTestId("card")).toBeVisible();
  await expectWrapped(page, needle);
}

async function revealWrapped(page: Page, needle: string): Promise<void> {
  await page.getByTestId("show-answer").click();
  await expectWrapped(page, needle);
}

async function typeLong(page: Page, needle: string): Promise<void> {
  await page.goto("/");
  await page.getByRole("button", { name: "JavaScript gotchas" }).click();
  await expect(page.getByTestId("prediction")).toBeVisible();
  await page.getByTestId("prediction").fill(needle);
  await expectWrapped(page, needle);
}

async function expectWrapped(page: Page, needle: string): Promise<void> {
  const width = page.viewportSize()?.width ?? 0;
  const problems = await page.evaluate(wrapped, { needle, width });
  expect(problems).toEqual([]);
}

function wrapped(input: { needle: string; width: number }): string[] {
  const needle = input.needle;
  const limit = input.width;
  const problems: string[] = [];
  if (window.innerWidth > limit) {
    problems.push(`viewport ${window.innerWidth}>${limit}`);
  }
  if (document.documentElement.scrollWidth > window.innerWidth) {
    problems.push(`page ${document.documentElement.scrollWidth}>${window.innerWidth}`);
  }
  const nodes = textLeaves();
  if (nodes.length === 0) problems.push("missing text");
  for (const el of nodes) noteFit(el, problems);
  return problems.slice(0, 8);

  function textLeaves(): HTMLElement[] {
    const found: HTMLElement[] = [];
    const selector = "h1, p, a, button, pre, textarea";
    for (const el of Array.from(document.querySelectorAll(selector))) {
      if (!(el instanceof HTMLElement) || !holds(el) || nested(el)) continue;
      found.push(el);
    }
    return found;
  }

  function holds(el: HTMLElement): boolean {
    const text = el instanceof HTMLTextAreaElement ? el.value : el.innerText;
    return text.includes(needle);
  }

  function nested(el: HTMLElement): boolean {
    for (const child of Array.from(el.children)) {
      if (child instanceof HTMLElement && holds(child)) return true;
    }
    return false;
  }

  function noteFit(el: HTMLElement, found: string[]): void {
    const box = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();
    if (box.right > limit + 0.5) found.push(`${tag} right ${Math.round(box.right)}`);
    const flow = getComputedStyle(el).overflowX;
    const mono = el.tagName === "TEXTAREA" || el.tagName === "PRE";
    const scrolls = mono && (flow === "auto" || flow === "scroll");
    if (!scrolls && el.scrollWidth > el.clientWidth + 1) {
      found.push(`${tag} clipped ${el.scrollWidth}>${el.clientWidth}`);
    }
  }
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
