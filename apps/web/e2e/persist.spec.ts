import { expect, test, type Page } from "@playwright/test";

test("given two cards, when the first is rated and the page reloads, then the next card is showing", async ({
  page,
}) => {
  await startDeck(page, "tide\tthe sea\nember\ta coal\nquill\ta pen");
  await expect(page.getByText("1 of 3", { exact: true })).toBeVisible();
  await rateCurrent(page);
  await page.reload();
  await expect(page.getByText("1 of 2", { exact: true })).toBeVisible();
  await expect(page.getByTestId("card")).not.toContainText("tide");
});

test("given twelve cards, when ten are rated and the page reloads immediately each time, then the counter drops and each rated card is gone", async ({
  page,
}) => {
  test.setTimeout(60_000);
  const lines = Array.from(
    { length: 12 },
    (_, index) => `word${index}\tmeaning ${index}`,
  );
  await startDeck(page, lines.join("\n"));
  const seen: string[] = [];
  let left = 12;
  for (let step = 0; step < 10; step += 1) {
    await expect(page.getByText(`1 of ${left}`, { exact: true })).toBeVisible();
    const prompt = await cardPrompt(page);
    expect(seen).not.toContain(prompt);
    seen.push(prompt);
    await rateCurrent(page);
    await page.reload();
    left -= 1;
  }
  await expect(page.getByText(`1 of ${left}`, { exact: true })).toBeVisible();
  expect(seen).not.toContain(await cardPrompt(page));
});

test("given a replay is still open, when the next card is rated, then the first rating stays in the pending list", async ({
  page,
}) => {
  const waiting: Array<() => void> = [];
  await page.route("**/api/reviews", async (route) => {
    await new Promise<void>((resolve) => {
      waiting.push(resolve);
    });
    await route.continue();
  });
  try {
    await startDeck(
      page,
      "word0\tmeaning 0\nword1\tmeaning 1\nword2\tmeaning 2\nword3\tmeaning 3",
    );
    await rateCurrent(page);
    const first = await pendingIds(page);
    expect(first).toHaveLength(1);
    await page.reload();
    await expect(page.getByText("1 of 3", { exact: true })).toBeVisible();
    await rateCurrent(page);
    expect(await pendingIds(page)).toEqual(expect.arrayContaining(first));
  } finally {
    for (const release of waiting) release();
  }
});

async function startDeck(page: Page, paste: string): Promise<void> {
  await page.goto("/new");
  await page.getByTestId("paste").fill(paste);
  await page.getByLabel("Deck title").fill("Persist");
  await page.getByTestId("done").click();
  await expect(page.getByTestId("card")).toBeVisible();
}

async function rateCurrent(page: Page): Promise<void> {
  const show = page.getByTestId("show-answer");
  const choice = page.getByTestId("choice").first();
  await expect(show.or(choice)).toBeVisible();
  if (await show.isVisible()) {
    await show.click();
    await page.getByTestId("got-it").click();
  } else {
    const answer = answerFor(await cardPrompt(page));
    await page.getByRole("button", { name: answer, exact: true }).click();
  }
  await page.getByTestId("confidence-4").click();
}

async function cardPrompt(page: Page): Promise<string> {
  return (await page.getByTestId("card").locator("h1").innerText()).trim();
}

async function pendingIds(page: Page): Promise<string[]> {
  const raw = await page.evaluate(() => localStorage.getItem("flashdeck-reviews"));
  const parsed = JSON.parse(raw ?? "[]") as { clientEventId: string }[];
  return parsed.map((row) => row.clientEventId);
}

function answerFor(prompt: string): string {
  const known: Record<string, string> = {
    tide: "the sea",
    ember: "a coal",
    quill: "a pen",
    "the sea": "tide",
    "a coal": "ember",
    "a pen": "quill",
  };
  if (known[prompt]) return known[prompt];
  const word = /^word(\d+)$/u.exec(prompt);
  if (word) return `meaning ${word[1]}`;
  const meaning = /^meaning (\d+)$/u.exec(prompt);
  if (meaning) return `word${meaning[1]}`;
  return prompt;
}
