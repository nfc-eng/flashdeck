# Engineering lessons

Notes from the release work on 28 November 2026.

## Stacked pull requests

What happened

GitHub refused the API merge of #45 with "Merging stacked PRs via this endpoint is not supported". #45 and #47 sat in stack #48, so the call that merges an ordinary pull request stopped there.

Why

A stacked pull request has a parent. The merge endpoint declines that pull request.

Rule

Open independent pull requests when the merge will go through the API. If a stack is already open, clear the stack parent, retarget the base to main, and merge each pull request on its own.

## Production deploy signal

What happened

The production smoke workflow waited for a GitHub deployment record. Vercel finished the production deploy and the workflow never started. Vercel had posted a commit status named Vercel, with state success and the description "Deployment has completed".

Why

Vercel records that deploy as a commit status on the SHA. This project has no GitHub deployment for it. The status target URL opens the Vercel inspector.

Rule

Start production smoke from that Vercel commit status on main, and call the production alias. The inspector URL is a different host.

## Browser install

What happened

The repo root depends on Playwright 1.57. apps/web depends on Playwright 1.65. The install step ran inside apps/web and downloaded Chromium for 1.65. The test step ran from the root and looked for the 1.57 browser, so the suite failed after an install that looked successful. continue-on-error on the install step let the later steps run, and a skipped phone step was reported as a broken production deploy.

Why

`pnpm exec playwright install` installs the browser that belongs to the Playwright package resolved in that directory. continue-on-error stores a failure on the step and lets the job continue. A skip is its own outcome, separate from success and from failure.

Rule

Install Chromium with the same Playwright package that launches the tests. Read every step outcome. Treat a setup failure as a setup failure and a skip as a skip, and fail the job when an outcome is failure.

## Undo after a locked answer

What happened

The push of ae985eb to main timed out in e2e/study.spec.ts, "creates a deck from a paste and opens the share link". The same spec had passed on the pull request. A basic card is sometimes dealt as pick-one. That face locks the choice and then asks for confidence. Rating on that path never stored history, so Undo stayed disabled. Playwright waits on a disabled button until the 30 second test timeout.

Why

The show-answer path records a swipe before the confidence tap, and that path pushes history. The lock-then-rate path did not. The face comes from the card's roll, so one run took the path with history and the next run did not.

Rule

When a spec fails on some runs and passes on others, find the branch the product takes only on some of those runs and fix that branch. Retrying the spec leaves the missing history in place.

## Tests that copy the screen

What happened

The share-link spec called count() on Show answer and on the choice buttons, then clicked whichever count was above zero. count() does not wait. While the card was still painting, both counts were zero and the next click looked for a confidence button that was not on screen yet. Those branches also named the controls from the day the spec was written, so a new face left the list behind.

Why

The spec kept a snapshot of the markup. The study screen draws one of several faces, and the paint is not instant.

Rule

Change the spec in the same commit as the screen. Wait until the control a person has to press is visible, then assert the outcome: Undo becomes enabled, and the same card comes back.
