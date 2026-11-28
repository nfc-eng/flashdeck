# Flashdeck style guide

The study screen is a card and a dock. The card is the thing you read. The dock is the thing you press. Everything else stays quiet.

Color and type are **DRAFT**. Nicholas wants more visual options, so a later direction can replace them by editing `apps/web/src/app/globals.css` only. Components use token utilities (`bg-ink`, `text-good`, `font-serif`) and the classes in that file. They do not set their own hex, font names, radii, or durations.

## DRAFT: color palette

These pairs are the current draft. `scripts/check-contrast.mjs` checks the text pairs at 4.5:1. The jobs stay even if the hues change: paper is the page, card is the object, ink is text and the primary button, good and miss are the two swipe outcomes, muted is secondary text.

| Token          | Draft value           | Job                                                |
| -------------- | --------------------- | -------------------------------------------------- |
| paper          | `#e3e6e1`             | Page background                                    |
| card           | `#f6f6f3`             | Card and secondary buttons                         |
| ink            | `#17211c`             | Text, focus ring, primary button fill              |
| muted          | `#3c4a43`             | Secondary text                                     |
| good / good-bg | `#145233` / `#d7eadf` | Got it, with the words as well as the tint         |
| miss / miss-bg | `#7a2218` / `#f6d5d0` | Did not get it, with the words as well as the tint |

## DRAFT: typography

Self-hosted from Fontsource. No Google Fonts request at runtime.

| Role      | Draft family                        | Where                             |
| --------- | ----------------------------------- | --------------------------------- |
| UI        | Atkinson Hyperlegible Next Variable | Body, buttons, labels             |
| Card text | Newsreader Variable                 | The term and the answer           |
| Code      | Atkinson Hyperlegible Mono Variable | Snippets and the prediction field |

Body text stays at 16px (`text-base`). Card terms use `font-serif` at a larger size.

## Shape and motion

These are not draft. They live next to the palette in the same file so a new direction can change them there.

| Token                | Value  | Job                                         |
| -------------------- | ------ | ------------------------------------------- |
| `--radius-card`      | 2px    | The card face                               |
| `--radius-control`   | 2px    | Dock buttons and the prediction field       |
| `--duration-fade`    | 100ms  | Reduced-motion fade                         |
| `--ease-card`        | linear | That fade                                   |
| `--motion-tilt`      | 8      | Max card rotation in degrees while dragging |
| `--motion-threshold` | 0.25   | Commit a swipe at 25% of the card width     |
| `--motion-flick`     | 0.5    | Or a flick faster than 0.5 px/ms            |

Swipe is off until the answer is showing. Undo is its own row, at least 44px, directly above the five confidence buttons. Haptics are `navigator.vibrate(10)` on Android only, at the swipe threshold and on a rating.

## Previews

Question side, then the rating strip. These show the draft palette.

![Question side](preview-question.png)

![Rating strip](preview-rating.png)

## Token layer

```css
@import "tailwindcss";

@theme {
  --font-sans: "Atkinson Hyperlegible Next Variable", sans-serif;
  --font-serif: "Newsreader Variable", serif;
  --font-mono: "Atkinson Hyperlegible Mono Variable", ui-monospace, monospace;
  --color-paper: #e3e6e1;
  --color-card: #f6f6f3;
  --color-ink: #17211c;
  --color-muted: #3c4a43;
  --color-good: #145233;
  --color-good-bg: #d7eadf;
  --color-miss: #7a2218;
  --color-miss-bg: #f6d5d0;
  --radius-card: 2px;
  --radius-control: 2px;
  --ease-card: linear;
}

:root {
  --duration-fade: 100ms;
  --motion-tilt: 8;
  --motion-threshold: 0.25;
  --motion-flick: 0.5;
}
```
