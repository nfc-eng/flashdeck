# Contributing

Node 24 and pnpm 10.24. From a fresh clone:

```bash
pnpm install
pnpm --filter @flashdeck/web dev
```

The dev database is SQLite at `file:./data/flashdeck.db` unless `DATABASE_URL` is a Postgres URL.

## Checks

CI runs these on every pull request:

| Job      | What it runs                                                                                                                                 |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| lint     | oxlint (`--max-warnings 0`), comment ratio, directory cap, import boundaries, token classes, contrast, Stylelint, Prettier, `pnpm typecheck` |
| sqlite   | `pnpm test:coverage` with `DATABASE_URL=file:./data/ci.db`                                                                                   |
| postgres | `pnpm test` against Postgres 16                                                                                                              |
| e2e      | production build, then Playwright on a 390×844 Chromium viewport                                                                             |
| pr-size  | pull requests over 400 changed lines fail; lockfiles, snapshots, and images are left out                                                     |

Oxlint categories: correctness, suspicious, pedantic, perf. Plugins: typescript, react, jsx-a11y, import, nextjs, unicorn, oxc. Type-aware lint is off because oxlint 1.95's type checker panics in this repo. See `AGENTS.md` for the rule limits and the three rules we turn off, with the reason.

Coverage thresholds in `vitest.config.ts` are 70% lines for the whole run. `packages/srs` stays at 90% lines. `packages/cards` and `packages/db` stay at 80% lines. Tests for the scheduler use fast-check. Playwright covers creating a deck from a paste, opening the share link in a fresh browser context, undo, and a code card rated before the output is shown. `study.spec.ts` runs axe. `targets.spec.ts` checks dock buttons are at least 44px.

Install the git hook with `pnpm exec lefthook install`.

## Layout

Keep feature code under `apps/web/src/features/<name>/` and export it from `index.ts`. Do not add a 13th source file to a directory. Split it.
