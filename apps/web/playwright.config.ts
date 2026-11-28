import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  use: {
    browserName: "chromium",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    baseURL: "http://127.0.0.1:3000",
  },
  webServer: {
    command: "node scripts/start-standalone.mjs",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI,
    env: { DATABASE_URL: "file:./data/e2e.db", AUTH_SECRET: "e2e-secret" },
  },
});
