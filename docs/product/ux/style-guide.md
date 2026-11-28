# Flashdeck style guide

Direction: Grid. The card is the thing you read. The dock is the thing you press. Color and motion show state, and the type does the personality.

Components use token utilities (`bg-ink`, `text-accent`, `font-display`) and the classes in `apps/web/src/app/globals.css`. They do not set their own hex, font names, radii, or durations. The dark theme follows the system. There is no toggle.

## Color

`scripts/check-contrast.mjs` checks these text pairs at 4.5:1 in the light `@theme` block and again with the dark overrides merged in.

| Token            | Light                                             | Dark                  | Job                                                          |
| ---------------- | ------------------------------------------------- | --------------------- | ------------------------------------------------------------ |
| paper            | `#fdfdfd`                                         | `#0f0f0f`             | Page background                                              |
| card             | `#fdfdfd`                                         | `#0f0f0f`             | Card face, secondary fill, text on ink                       |
| sunken           | `#f0f0f0`                                         | `#1c1c1c`             | Code, skeletons, the offline strip                           |
| ink              | `#0b0b0b`                                         | `#f5f5f5`             | Text, every rule, primary fill                               |
| muted            | `#4d4d4d`                                         | `#b3b3b3`             | Secondary text, intervals, comments                          |
| accent           | `#0d31d9`                                         | `#82c0ff`             | Counters, links, focus ring, code strings and numbers        |
| good / good-bg   | `#0d31d9` / `#e0ebff`                             | `#82c0ff` / `#132548` | Got it. Blue, so it stays distinct from miss                 |
| miss / miss-bg   | `#9b120c` / `#ffe5e0`                             | `#fd8c7d` / `#421611` | Didn’t get it, and errors                                    |
| conf-1 to conf-5 | `#ffb0a4` `#ff9645` `#ffe15f` `#8cffa7` `#87c8ff` | same                  | Confidence blocks. Each one also shows its numeral and label |
| on-conf          | `#0b0b0b`                                         | `#0b0b0b`             | Text and the inset focus ring on those blocks                |

`good` and `accent` share a hue. They stay separate tokens because the jobs differ.

## Typography

Archivo for the UI, the card, and numerals. IBM Plex Mono for code, intervals, and the prediction field. Both load through `next/font` and are served from this origin.

| Role    | Size    | Weight     | Where                                                                                 |
| ------- | ------- | ---------- | ------------------------------------------------------------------------------------- |
| Display | 64 / 64 | 700        | Study counter and the home due count. 40px when the viewport is 700px tall or shorter |
| 3xl     | 40 / 44 | 600        | A short card prompt, up to 40 characters                                              |
| 2xl     | 32 / 36 | 600        | A medium prompt, and screen headings                                                  |
| xl      | 24 / 30 | 600        | A long prompt, the answer, key numerals                                               |
| lg      | 20 / 28 | 600        | The wordmark and deck titles                                                          |
| base    | 16 / 24 | 400        | Reading text, buttons, inputs, code                                                   |
| sm      | 14 / 20 | 500 or 600 | Labels, intervals, helper text                                                        |

Headings at 24px and up use `tracking-tight` and `text-balance`. Body uses `text-pretty` and `word-spacing: 0.08em`, so Archivo’s narrow space stays readable. Code resets that spacing. Text is left aligned, in sentence case. Numbers that change use `tabular-nums`. The rating strip is full bleed. “Locked in” stays on one line at 360px and wider. Below 22rem the keys stack into rows.

## Shape and motion

| Token                | Value  | Job                                     |
| -------------------- | ------ | --------------------------------------- |
| `--radius-card`      | 0      | The card face                           |
| `--radius-control`   | 0      | Dock controls                           |
| `--duration-fade`    | 100ms  | The reduced-motion fade                 |
| `--duration-base`    | 140ms  | The card exit after a confidence tap    |
| `--duration-slow`    | 160ms  | Snap-back under the swipe threshold     |
| `--ease-card`        | linear | Those moves                             |
| `--motion-tilt`      | 8      | Max drag rotation, in degrees           |
| `--motion-threshold` | 0.25   | Commit a swipe at 25% of the card width |
| `--motion-flick`     | 0.5    | Or a flick faster than 0.5 px/ms        |

Rules are 2px ink. The card frame and the line above the dock are 4px. There is no shadow and no gradient. Swipe is off until the answer is showing. Undo is its own row, at least 48px, directly above the current step. Haptics are `navigator.vibrate(10)` on Android only.

With reduced motion, nothing translates or tilts. The exit is the 100ms fade.
