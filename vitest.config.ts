import path from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
  esbuild: { jsx: "automatic" },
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
        "apps/web/src/features/**/components/**/*.tsx",
        "apps/web/src/features/**/hooks/**/*.ts",
        "apps/web/src/server/**/*.ts",
      ],
      exclude: ["**/*.test.ts", "**/types.ts"],
      thresholds: {
        lines: 70,
        statements: 70,
        functions: 65,
        branches: 60,
        "packages/srs/src/**/*.ts": {
          lines: 90,
          statements: 90,
          functions: 85,
          branches: 70,
        },
        "packages/cards/src/**/*.ts": {
          lines: 80,
        },
        "packages/db/src/**/*.ts": {
          lines: 80,
        },
      },
    },
  },
});
