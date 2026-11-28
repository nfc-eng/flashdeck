# Ops

Hosted Flashdeck reads these names from the environment. Values stay in Vercel and in GitHub Actions secrets.

`NEXT_PUBLIC_APP_URL` is the public origin for share links and Open Graph URLs.

`ADMIN_TOKEN` unlocks the all-learner table on `/measure`.

`AUTH_SECRET` signs the device cookie. Hosted mode exits on startup when `AUTH_SECRET` is unset.

`FLASHDECK_MODE` is `hosted` on the Vercel project. A self-hosted install uses `selfhost`.

`BILLING_ENABLED` is `false`. Study stays free until that name is the string `true`.

`DATABASE_URL` is the Neon Postgres URL. [`infra/provision-db.sh`](../infra/provision-db.sh) creates the database and connects it to production and preview. Neon sets `POSTGRES_URL` and the other `PG*` names. The script prints those names and leaves the values out.

## Deployment protection

Vercel Deployment Protection covers preview deployments. Production stays open, so the production URL does not ask for a login.

A Protection Bypass for Automation secret exists for CI and UAT. Vercel and GitHub Actions both call it `VERCEL_AUTOMATION_BYPASS_SECRET`. The value is not in this repo.

`vercel.json` has no key that limits Deployment Protection to previews. [`infra/preview-protection.sh`](../infra/preview-protection.sh) prints the CLI for that:

```bash
vercel project protection flashdeck --scope nfc-engs-projects
```

A protected preview accepts the secret as the `x-vercel-protection-bypass` header. The same call from a laptop:

```bash
vercel curl /api/health --protection-bypass "$VERCEL_AUTOMATION_BYPASS_SECRET"
```

## Auto-revert

When production smoke fails on a commit that is on main, the workflow opens a revert pull request for that commit. The pull request is labeled `prod-broken` and the smoke issue links to it. You merge the revert yourself. The workflow does not merge it.

A setup failure (install or Chromium) opens `prod-smoke-infra` and does not open a revert. A commit whose subject starts with `Revert` is left alone, so a bad revert does not revert itself. A manual smoke run does not open a revert.

The repository variable `AUTO_REVERT` defaults to on when it is unset. Set it to `off` to stop opening revert pull requests. `false`, `0`, and `no` also switch it off.

## Mutation testing

`pnpm mutation` runs Stryker on `packages/srs` and `packages/cards`. The workflow `.github/workflows/mutation.yml` runs that command every Monday at 15:00 UTC, and you can start the same workflow by hand. Pull requests leave it off.

The mutation score on the scheduler and the card parser is 74.45%. The run fails when the score falls under 69.45%, five points under that baseline.
