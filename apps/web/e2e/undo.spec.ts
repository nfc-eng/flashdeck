import { expect, test } from "@playwright/test";

test("undo is ready as soon as a multiple-choice answer is rated", async ({ page }) => {
  const created = await page.request.post("/api/collections", {
    data: { title: "Choices" },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { id: string };
  const imported = await page.request.post(`/api/collections/${body.id}/import`, {
    data: {
      text: [
        "cat - a small animal",
        "dog - barks",
        "tide - the sea rising",
        "library - a room of books",
      ].join("\n"),
    },
  });
  expect(imported.ok()).toBeTruthy();
  await page.goto(`/study/${body.id}?face=pick-one`);
  const choice = page.getByTestId("choice").first();
  await expect(choice).toBeVisible();
  const prompt = await page.getByRole("heading").first().innerText();
  await choice.click();
  await page.getByTestId("confidence-4").click();
  await expect(page.getByTestId("undo")).toBeEnabled();
  await page.getByTestId("undo").click();
  await expect(page.getByTestId("answer")).toHaveCount(0);
  await expect(page.getByTestId("choice").first()).toBeVisible();
  await expect(page.getByRole("heading").first()).toHaveText(prompt);
});
