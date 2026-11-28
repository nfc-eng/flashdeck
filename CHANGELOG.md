# Changelog

All notable changes to Flashdeck are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- When production smoke fails on a main deploy, a revert pull request is opened for that commit. You merge it yourself.
- If Actions cannot open that pull request, the revert branch stays and the smoke issue links the compare page.
- You can name a collection, add one card, and import JSON, CSV, or front-and-back lines.
- A collection counts cards you have not seen as ready to study. The header says how many are left to study, or that you are done for today.
- The home row for a collection says the same ready count, or "Done for today".
- An unknown page offers a way back to Flashdeck.
- Reloading in the middle of study keeps your place in the count.
- Undo stays hidden until a rating can be undone. Its row stays put so the card does not jump.

## [0.1.0] - 2026-11-28

### Added

- You can make a deck, open a share link, and review cards on an FSRS schedule. Study stays free.
- A review can show another face of the same card. A code card can run in the browser.

### Fixed

- Undo after you lock a multiple-choice answer returns to the same card.
- Long code lines and long words stay on the phone screen.
- The picture for a shared deck shows the card count as one line of text.

### Changed

- A production deploy is checked on a phone at 390 and 430 pixels wide. A failed check opens an issue.
- Hosted Flashdeck refuses to start when `AUTH_SECRET` is missing.
- `infra/provision-db.sh` creates the Neon database and connects it to Vercel. The script prints the variable names and leaves the secrets out.
- Release checks require coverage on the scheduler, the card parser, and the database, and they reject a pull request over 400 lines.
