# Architecture

Flashdeck is a pnpm workspace. `apps/web` is the Next.js app. `packages/srs` schedules reviews. `packages/db` is Drizzle on SQLite and Postgres. `packages/cards` parses pasted cards.

## Request path

`apps/web/src/proxy.ts` runs before a page or API route. It checks the `fd_device` cookie. A missing or bad signature is replaced with a new signed id, and the verified id is passed to the app as `x-fd-device`. Server code reads that header, then the cookie, and rejects a tampered cookie that the proxy did not replace.

Deck pages and the study screen load a due queue: cards whose FSRS due time has arrived, plus a capped set of new cards. A review POSTs to `/api/reviews` with a `clientEventId`. The handler validates the body with zod, applies FSRS, writes `review_logs` (before and after) and `card_states`, and returns the same row if that event id was already stored.

Undo POSTs a new event whose `revertsClientEventId` points at the review it undoes. The server appends a row with `reverts_id` and rebuilds `card_states` from the log. `/measure` ignores both the reverted row and the row it reverts.

## Where state lives

| State                                    | Store                                           |
| ---------------------------------------- | ----------------------------------------------- |
| Deck, cards, variants, share links       | SQLite file or Postgres                         |
| FSRS card                                | `card_states`, one row per owner and card       |
| Every review, including undos            | `review_logs`, append-only                      |
| Signed device id                         | `fd_device` cookie                              |
| Reviews the network has not accepted yet | IndexedDB database `flashdeck`, store `reviews` |

`FLASHDECK_MODE` is `selfhost` or `hosted`. The health check reports it. SQLite is the default. A Postgres `DATABASE_URL` selects the other driver. `BILLING_ENABLED` stays off, and study is not a paid feature in either mode.

## Decisions

The ADRs in this folder record the choices that are expensive to undo:

- [0001 Next.js and Tailwind](adr/0001-next-and-tailwind.md)
- [0002 SQLite and Postgres through Drizzle](adr/0002-sqlite-postgres-drizzle.md)
- [0003 FSRS](adr/0003-fsrs.md)
- [0004 Confidence mapping](adr/0004-confidence-mapping.md)
- [0005 Oxlint only](adr/0005-oxlint-only.md)
- [0006 Device cookie and IndexedDB](adr/0006-device-cookie-and-indexeddb.md)
