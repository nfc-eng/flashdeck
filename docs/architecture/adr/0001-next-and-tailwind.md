# ADR 0001: Next.js App Router and Tailwind v4

Status: accepted

## Context

Shared deck links need a server-rendered page and an Open Graph image. The study screen needs pointer events in the browser. The same app has to run in Docker and on Vercel. The comparison is in [framework research](../../product/research/framework-research.md).

## Decision

Use Next.js App Router with Tailwind CSS v4. Deck pages, metadata, and `next/og` images are server code. The editor and the study session are client components. Colors, type, radii, and motion live in `apps/web/src/app/globals.css`. The palette and the type families are draft. The token file is the only place a new direction has to edit.

## Consequences

The client bundle is larger than a SvelteKit build. `output: "standalone"` is how Docker and the Playwright server start the app (`node .next/standalone/apps/web/server.js` after the static files are copied beside it). `metadataBase` comes from `NEXT_PUBLIC_APP_URL`, then `VERCEL_PROJECT_PRODUCTION_URL`.
