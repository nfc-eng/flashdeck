# infra

`provision-db.sh` creates Flashdeck's production database from code.

What it does, in order:

1. Checks `VERCEL_TOKEN` and links a temp directory to the `flashdeck` project.
2. Accepts the Neon marketplace terms for the team and creates a free-plan Neon
   Postgres named `flashdeck-db` (default region `iad1`). Skipped if it exists.
3. Connects it to production and preview. Neon sets `DATABASE_URL`,
   `DATABASE_URL_UNPOOLED`, `POSTGRES_URL` and the other `PG*` names, which the
   script lists by name only.
4. Starts a production deployment from `main` through the Vercel API and waits
   until it is READY with its aliases.

Run it:

    VERCEL_TOKEN=... ./infra/provision-db.sh

Override the defaults with `VERCEL_SCOPE`, `VERCEL_PROJECT`, `VERCEL_PROJECT_ID`,
`VERCEL_TEAM_ID`, `DB_NAME`, `DB_REGION` and `DEPLOY_REF`. Re-running is safe: it
reuses the existing database and only redeploys. Free plan only, no payment.

The app creates its tables on first request (`migrate` in `packages/db`), so there
is no separate migration step.

Smoke test the result with `e2e/prod-smoke.spec.ts`:

    BASE_URL=https://flashdeck-nfc-engs-projects.vercel.app npx playwright test
