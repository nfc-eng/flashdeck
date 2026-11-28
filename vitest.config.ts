import path from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve("apps/web/src") },
  },
  test: {
    environment: "node",
    include: ["packages/**/*.test.ts", "apps/web/src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: [
        "packages/srs/src/**/*.ts",
        "packages/cards/src/**/*.ts",
        "packages/db/src/**/*.ts",
        "apps/web/src/features/**/lib/**/*.ts",
      ],
      exclude: ["**/*.test.ts", "**/types.ts"],
      thresholds: {
        lines: 80,
        statements: 80,
        functions: 80,
        branches: 70,
      },
    },
  },
});
