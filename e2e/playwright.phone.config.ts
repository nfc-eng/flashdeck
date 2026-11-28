import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  testMatch: /phone-fit\.spec\.ts/u,
  reporter: "list",
  use: { trace: "off" },
});
