# Changelog

All notable changes to Flashdeck are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- When production smoke fails on a main deploy, a revert pull request is opened for that commit. You merge it yourself.
- If Actions cannot open that pull request, the revert branch stays and the smoke issue links the compare page.
- You can preview a paste of JSON, CSV, or front-and-back lines before it is saved. A header row named front/back, term/definition, or question/answer is skipped.
- Cards you have not seen count as ready to study. The home line is "6 to study" or "Done for today". The collection header is "6 cards, 6 to study", "6 cards, 2 to study", or "6 cards, done for today".
- A rating survives an immediate reload, including a run of reloads. The next card stays the next card.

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
