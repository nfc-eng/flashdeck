# Flashdeck

Make a collection, share a link, and review on an FSRS schedule. Study modes stay free. You can run it yourself.

## Run it

```bash
docker compose up --build
```

Or, with Node 24:

```bash
pnpm install
pnpm --filter @flashdeck/web dev
```

SQLite is the default (`file:./data/flashdeck.db`). Set `DATABASE_URL` to a Postgres URL for Vercel. See `.env.example`. `BILLING_ENABLED` stays `false` until you turn Stripe on. Study, scheduling, and export are not paid features. Hosted names and preview protection are in [docs/ops.md](docs/ops.md).

Vercel project root: `apps/web`.

## Layout

- `apps/web` is the Next.js app.
- `packages/srs` is the scheduler and review session.
- `packages/db` is Drizzle on SQLite and Postgres.
- `packages/cards` parses pasted cards.
- `docs/` holds the product notes.

## Design

The palette and type are draft. The rules that outlast them are not.

- [Style guide](docs/product/ux/style-guide.md)
- [Design invariants](docs/product/ux/design-invariants.md)

Colors, fonts, radii, and motion live in `apps/web/src/app/globals.css`.

## Agents

[AGENTS.md](AGENTS.md) points at the skills in `.cursor/skills/stop-slop`, `.cursor/skills/no-ai-design-slop`, and `.cursor/skills/humanizer`.

Upstream: [stop-slop](https://github.com/hardikpandya/stop-slop), [no-ai-design-slop](https://github.com/MengTo/Skills/tree/main/agent-skills/ui/no-ai-design-slop), and [humanizer](https://github.com/blader/humanizer) (MIT).

## Product notes

- [PRD](docs/product/prd.md)
- [Memory techniques](docs/product/research/memory-techniques.md)
- [Framework research](docs/product/research/framework-research.md)
- [Study UI research](docs/product/research/ui-study.md)
- [Architecture](docs/architecture/overview.md)

## License

AGPL-3.0. You can run and change Flashdeck. If you host a modified version, you share the source.
