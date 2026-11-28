import { expect, test } from "@playwright/test";

test("given two cards, when the first is rated and the page reloads, then the next card is showing", async ({
  page,
}) => {
  await page.goto("/new");
  await page.getByTestId("paste").fill("tide\tthe sea\nember\ta coal\nquill\ta pen");
  await page.getByLabel("Deck title").fill("Persist");
  await page.getByTestId("done").click();
  await expect(page.getByText("1 of 3")).toBeVisible();
  const show = page.getByTestId("show-answer");
  const choice = page.getByTestId("choice").first();
  await expect(show.or(choice)).toBeVisible();
  if (await show.isVisible()) {
    await show.click();
    await page.getByTestId("got-it").click();
  } else {
    const prompt = (await page.getByTestId("card").locator("h1").innerText()).trim();
    const answer = answerFor(prompt);
    await page.getByRole("button", { name: answer, exact: true }).click();
  }
  await page.getByTestId("confidence-4").click();
  await page.reload();
  await expect(page.getByText("1 of 2")).toBeVisible();
  await expect(page.getByTestId("card")).not.toContainText("tide");
});

function answerFor(prompt: string): string {
  const pairs: Record<string, string> = {
    tide: "the sea",
    ember: "a coal",
    quill: "a pen",
    "the sea": "tide",
    "a coal": "ember",
    "a pen": "quill",
  };
  return pairs[prompt] ?? prompt;
}
