# Design invariants

Rules that stay when the draft palette and type in [style-guide.md](style-guide.md) change.

## Always

1. One focal object on the study screen: the card. One primary control in the dock for the current step.
2. No card inside a card. The flashcard is the only object that looks like a card.
3. Color is never the only signal. Got it and Did not get it are words plus a tint.
4. Swipe does nothing until the answer is visible. Buttons do the same job as the swipe.
5. Undo is its own row, at least 44px tall and wide, directly above the five confidence buttons.
6. Confidence buttons are No idea, Close, Shaky, Solid, Locked in. They sit in a fixed order. The answer stays hidden until the tap on an auto-graded card.
7. Motion explains the drag. Reduced motion is a fade of `--duration-fade` and no tilt.
8. Haptics are Android only, through `navigator.vibrate(10)`.
9. Body text is at least 16px. Dock targets are at least 44px. The dock clears the home indicator.
10. Colors, fonts, radii, and motion numbers are set only in `apps/web/src/app/globals.css`.

## Enforced in CI

| Check                                       | Where                                         |
| ------------------------------------------- | --------------------------------------------- |
| No arbitrary Tailwind values in `className` | `node scripts/check-tokens.mjs`               |
| Token text pairs at 4.5:1                   | `node scripts/check-contrast.mjs`             |
| CSS syntax and unknown at-rules             | `pnpm exec stylelint "apps/web/src/**/*.css"` |
| axe on the study screen                     | `apps/web/e2e/study.spec.ts`                  |
| Dock buttons at least 44px                  | `apps/web/e2e/targets.spec.ts`                |

Oxlint stays the JavaScript linter, with zero warnings. These checks are scripts, Stylelint, and Playwright. They do not go through an Oxlint JS plugin.

## Not enforced in CI yet

- Whether a screen has one focal point.
- Card-inside-card layouts, beyond the token lint.
- Right-to-left layout, 200% text, and 360px overflow. Cover them when you change a screen.
- That Android haptics fire on a device. The code path is gated on the Android user agent.
- The draft palette itself. Contrast checks the current pairs. It does not decide if the hues are the ones we want.
- VoiceOver and TalkBack. axe covers a slice of the markup.

## Starting swipe values

Keep these until a test says to change them. They are the CSS variables `--motion-threshold` (0.25 of card width), `--motion-flick` (0.5 px/ms), and `--motion-tilt` (8 degrees).

## Configs

Stylelint (`.stylelintrc.json`):

```json
{
  "extends": ["stylelint-config-standard"],
  "rules": {
    "at-rule-no-unknown": [true, { "ignoreAtRules": ["theme"] }],
    "import-notation": "string",
    "selector-class-pattern": null,
    "custom-property-pattern": null
  }
}
```

Token lint: fail if a `className` string contains `[`.

Contrast lint: read `--color-*` from the `@theme` block and require 4.5:1 for ink/paper, ink/card, card/ink, muted/paper, muted/card, good/good-bg, and miss/miss-bg.

Playwright: `study.spec.ts` runs axe. `targets.spec.ts` measures every `[data-dock] button` at a 390 by 844 viewport and fails under 44px.
