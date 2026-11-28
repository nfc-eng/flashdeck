import { expect, test, type Page } from "@playwright/test";

const answers: Record<string, string> = {
  cat: "a small animal",
  dog: "barks",
  tide: "the sea rising",
  library: "a room of books",
};

test("a wrong rating, then Next, shows no note", async ({ page }) => {
  const id = await collection(page, "Notes", [
    ["cat", "a small animal"],
    ["dog", "barks"],
    ["tide", "the sea rising"],
    ["library", "a room of books"],
  ]);
  await page.goto(`/study/${id}?face=pick-one`);
  await expect(page.getByTestId("choice").first()).toBeVisible();
  const prompt = (await page.getByRole("heading").first().innerText()).trim();
  await pickWrong(page, prompt);
  await page.getByTestId("confidence-4").click();
  const note = page.getByText("You were sure, and the answer was different.");
  await expect(note).toBeVisible();
  await page.getByTestId("next-card").click();
  await expect(note).toHaveCount(0);
  await expect(page.getByRole("heading").first()).not.toHaveText(prompt);
});

test("undo stays a short control after rating a flip card", async ({ page }) => {
  const id = await collection(page, "Flip", [
    ["tide", "the sea rising"],
    ["cat", "a small animal"],
  ]);
  await page.goto(`/study/${id}?face=original`);
  await expect(page.getByTestId("show-answer")).toBeVisible();
  await expect(page.getByTestId("undo")).toHaveCount(0);
  const reserved = await page.getByTestId("undo-row").boundingBox();
  expect(reserved?.height ?? 0).toBeGreaterThanOrEqual(48);
  const dock = await page.locator("[data-dock]").boundingBox();
  expect(dock?.height ?? 999).toBeLessThan(220);
  await page.getByTestId("show-answer").click();
  await page.getByTestId("miss").click();
  await page.getByTestId("confidence-4").click();
  const undo = page.getByTestId("undo");
  await expect(undo).toBeEnabled();
  const box = await undo.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  expect(box?.height ?? 0).toBeLessThanOrEqual(48);
});

test("samples sit under the user's collections", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Try a sample" })).toBeVisible();
  await expect(page.getByTestId("your-collections")).toContainText(
    "No collections yet.",
  );
  await expect(page.getByTestId("your-collections")).not.toContainText(
    "JavaScript gotchas",
  );
  const created = await page.request.post("/api/collections", {
    data: { title: "Spanish verbs" },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  const added = await page.request.post(`/api/collections/${body.id}/cards`, {
    data: { front: "ir", back: "to go" },
  });
  expect(added.ok()).toBeTruthy();
  const seeded = await page.request.post("/api/seed");
  expect(seeded.ok()).toBeTruthy();
  await page.goto("/");
  const yours = page.getByTestId("your-collections");
  await expect(yours.getByRole("link", { name: /Spanish verbs/u })).toBeVisible();
  await expect(yours.getByRole("link", { name: /JavaScript gotchas/u })).toHaveCount(0);
  await expect(page.getByTestId("sample-decks")).toContainText("JavaScript gotchas");
  await expect(page.getByText("No collections yet.")).toHaveCount(0);
});

async function collection(
  page: Page,
  title: string,
  cards: string[][],
): Promise<string> {
  const created = await page.request.post("/api/collections", { data: { title } });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  const imported = await page.request.post(`/api/collections/${body.id}/import`, {
    data: { text: cards.map(([front, back]) => `${front} - ${back}`).join("\n") },
  });
  expect(imported.ok()).toBeTruthy();
  return body.id;
}

async function pickWrong(page: Page, prompt: string): Promise<void> {
  const correct = answers[prompt];
  if (!correct) throw new Error(`No answer for ${prompt}`);
  const choices = page.getByTestId("choice");
  const count = await choices.count();
  for (let index = 0; index < count; index += 1) {
    const label = (await choices.nth(index).innerText()).trim();
    if (label !== correct) {
      await choices.nth(index).click();
      return;
    }
  }
  throw new Error(`No wrong choice for ${prompt}`);
}
