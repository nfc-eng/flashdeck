# ADR 0005: Oxlint is the only linter

Status: accepted

## Context

The repo needs a strict lint pass in CI: complexity, file size, hook rules, and zero warnings. ESLint with type-aware rules was the first plan. `oxlint-tsgolint` panics on `consistent-return` in this codebase, so type-aware mode cannot be turned on.

## Decision

Oxlint is the linter. ESLint is not installed. `options.typeAware` is false. `typescript/no-floating-promises` stays on. React hook rules come from the oxlint `react` plugin. Complexity, depth, params, statements, and line limits are errors. CI also runs `check-comments`, `check-layout`, `check-boundaries`, `check-contrast`, `check-tokens`, Stylelint, Prettier, and `tsc`.

Comments count, including `/** */` blocks. A short license header at the top of a file is the only block that is exempt. `next-env.d.ts` is generated, gitignored, and skipped by the comment scan.

## Consequences

A rule that needs TypeScript type information is not available here. The comment ratio will fail a short file that carries a one-line JSDoc. Put the decision in the name or in a longer file, or drop the comment.
