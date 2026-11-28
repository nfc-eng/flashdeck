import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  testMatch: /prod-smoke\.spec\.ts/u,
  reporter: "list",
  use: { trace: "off" },
});
