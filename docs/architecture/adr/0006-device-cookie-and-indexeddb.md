# ADR 0006: Device cookie and IndexedDB

Status: accepted

## Context

Someone who opens a shared link has to study without an account, and the due queue has to be there on the next visit. The PRD also asks for offline study: reviews made on a train should sync when the network returns. A cookie alone fails offline. IndexedDB alone cannot build the server-side due queue or the aggregate measure view.

## Decision

Keep both, with different jobs.

The signed `fd_device` cookie is the learner's id on the server when there is no account. `AUTH_SECRET` is the HMAC key. A tampered cookie is rejected. Reviews, card state, and "my stats" are stored for that device. A later account can claim the same device id.

IndexedDB (`flashdeck` / `reviews`) is the outbox. Each review is written locally first, then posted with its `clientEventId`. If `fetch` fails, the row stays. The study screen flushes the queue on load and when the browser fires `online`. The server treats a repeated `clientEventId` as the same review, so a retry cannot double-schedule a card. Undo is another queued event that names the client id it reverts, and the flush sends them in order.

## Consequences

The server remains the schedule authority whenever the network works. Two browsers are two devices until an account exists to join them. A cleared cookie starts a new device. The outbox does not replace the server log. It is how the log gets the events that happened while `fetch` could not.
