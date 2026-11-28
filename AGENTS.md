# Agent notes

Apply `.cursor/skills/stop-slop` and `.cursor/skills/humanizer` to copy and docs. Apply `.cursor/skills/no-ai-design-slop` to UI. Read them before editing those surfaces. Humanizer is vendored from https://github.com/blader/humanizer under the MIT license in `.cursor/skills/humanizer/LICENSE`.

Visual design: [docs/product/ux/style-guide.md](docs/product/ux/style-guide.md) and [docs/product/ux/design-invariants.md](docs/product/ux/design-invariants.md). The palette and type sections are draft. Change colors, fonts, radii, and motion only in `apps/web/src/app/globals.css`.

## Layout

The Next.js app lives in `apps/web`. Shared packages are `packages/srs`, `packages/db`, and `packages/cards`. Product notes live under `docs/`.

UI code is grouped by feature under `apps/web/src/features/{study,editor,variants,run-it,measure}`. Each feature exports from its `index.ts`. Other features import that entry only. A directory holds at most 12 source files.

## Checks before you finish

From the repo root, with Node 24:

```bash
pnpm exec oxlint --max-warnings 0
node scripts/check-comments.mjs
node scripts/check-layout.mjs
node scripts/check-boundaries.mjs
node scripts/check-contrast.mjs
node scripts/check-tokens.mjs
pnpm exec stylelint "apps/web/src/**/*.css"
pnpm typecheck
pnpm test:coverage
```

Oxlint is the linter. ESLint is not installed. Oxlint 1.95 can request type-aware rules, but `oxlint-tsgolint` panics on `consistent-return` in this repo, so `options.typeAware` is false. `typescript/no-floating-promises` is still enabled. React hook rules ship inside the `react` plugin (`react/rules-of-hooks`, `react/exhaustive-deps`). The automatic JSX runtime means `react/react-in-jsx-scope` is off.

These rules are errors, with zero warnings: complexity 10, max-depth 3, max-nested-callbacks 3, max-params 4, max-lines-per-function 60 (off in tests), max-statements 20, max-lines 200 (300 in tests, blank lines and comments skipped).

`no-await-in-loop` and `require-await` are off. Deck saves, migrations, and QuickJS runs have to happen one after another, and the database helper is async for both drivers. `unicorn/require-post-message-target-origin` is off because `Worker.postMessage` has no origin argument.

Comments: JSDoc on exported functions, plus a short reason where a decision is not obvious. No commented-out code. No TODO or FIXME without an issue link. `scripts/check-comments.mjs` fails when comment lines exceed 10% of source lines outside JSDoc.

Pre-commit: `pnpm exec lefthook install` once. The hook runs oxlint, the three scripts, typecheck, and Prettier on staged files. This environment sets `core.hooksPath`, so Lefthook may need `--force`.

## Study features

Many Faces and Run It are `features/variants` and `features/run-it`. A card has one FSRS schedule. A review can show a variant. Code cards run in QuickJS inside a worker.
