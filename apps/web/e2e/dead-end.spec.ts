import { execFileSync } from "node:child_process";

import { expect, test } from "@playwright/test";

test("new and stats pages can return home", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/new");
  await expect(page.getByRole("link", { name: "Close" })).toHaveAttribute("href", "/");
  await page.goto("/measure");
  await expect(page.getByRole("link", { name: "Collections" })).toHaveAttribute(
    "href",
    "/",
  );
});

test("a missing share link explains itself and goes home", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/d/not-a-real-code");
  await expect(page).toHaveTitle("Flashdeck");
  await expect(
    page.getByRole("heading", { name: "This link does not match a collection." }),
  ).toBeVisible();
  await expect(
    page.getByText("Nothing on this device uses that address."),
  ).toBeVisible();
  await page.getByRole("link", { name: "Go to Flashdeck" }).click();
  await expect(page.getByRole("heading", { name: "Flashdeck" })).toBeVisible();
});

test("a revoked share link keeps its heading", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const created = await page.request.post("/api/collections", {
    data: { title: "Gone" },
  });
  expect(created.ok()).toBeTruthy();
  const body = (await created.json()) as { code: string };
  execFileSync("sqlite3", [
    ".next/standalone/apps/web/data/e2e.db",
    `update share_links set revoked_at = ${Date.now()} where code = '${body.code}'`,
  ]);
  await page.goto(`/d/${body.code}`);
  await expect(page).toHaveTitle("Flashdeck");
  await expect(
    page.getByRole("heading", { name: "This link was revoked." }),
  ).toBeVisible();
  await expect(page.getByText("The owner turned this link off.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Go to Flashdeck" })).toBeVisible();
});

test("given an unknown address, when it opens, then you can go home", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/this-page-does-not-exist", "/study/does-not-exist"]) {
    await page.goto(path);
    await expect(page).toHaveTitle("Flashdeck");
    await expect(
      page.getByRole("heading", { name: "This page is not here." }),
    ).toBeVisible();
    await expect(
      page.getByText("Nothing on this device uses that address."),
    ).toBeVisible();
    await expect(page.getByText("404")).toHaveCount(0);
  }
  await page.getByRole("link", { name: "Go to Flashdeck" }).click();
  await expect(page.getByRole("heading", { name: "Flashdeck" })).toBeVisible();
});

test("an unknown collection is not the default 404", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/c/not-a-real-collection");
  await expect(page).toHaveTitle("Flashdeck");
  await expect(
    page.getByRole("heading", { name: "This collection is not here." }),
  ).toBeVisible();
  await expect(
    page.getByText("Nothing on this device uses that address."),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Go to Flashdeck" })).toBeVisible();
  await expect(page.getByText("404")).toHaveCount(0);
});
