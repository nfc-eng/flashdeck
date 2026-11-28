# Design invariants

Rules for the Grid direction in [style-guide.md](style-guide.md). The old draft numbered these 1 to 10. Grid amends 2, 3, 7, and 9, and adds 11 to 13. The repo never used FD-22 or FD-24 as identifiers.

## Always

1. One focal object on the study screen: the card. One primary control in the dock for the current step.
2. The flashcard is the only object that looks like a card. The stack behind it is the deck, drawn as two layers on that same object. Those layers are CSS pseudo-elements, so they are not in the accessibility tree and they take no clicks. Code blocks use the sunken fill with a 4px left rule, not a frame.
3. Color is never the only signal. Got it and Didn’t get it are words plus a tint. Each confidence block shows its numeral and its label as well as its fill.
4. Swipe does nothing until the answer is visible. Buttons do the same job as the swipe.
5. Undo is its own row, at least 44px tall and wide, directly above the current step. The five confidence buttons are the rate step.
6. Confidence buttons are No idea, Close, Shaky, Solid, Locked in. They sit in a fixed order. On an auto-graded card the answer stays hidden until the confidence tap, then the feedback line shows it.
7. Motion is the drag, the 160ms snap-back, and the 140ms exit. Reduced motion is a fade of `--duration-fade` with no tilt and no translation.
8. Haptics are Android only, through `navigator.vibrate(10)`.
9. Reading text (prompt, answer, body, code, inputs) is at least 16px. The label tier (key labels, intervals, meta, helper text) is at least 14px. Dock targets are at least 44px. The dock clears the home indicator.
10. Colors, fonts, radii, and motion numbers are set only in `apps/web/src/app/globals.css`. Installed chrome colors live in `manifest.ts`. The app icon’s ink square and paper letter live in `icon.tsx`. `public/favicon.svg` repeats those two colors because a static SVG cannot read the variables.
11. Accent is used only for counter numerals, links, the focus ring, and code strings and numbers.
12. Fills mean state: swipe tint (`good-bg`, `miss-bg`), confidence blocks, and ink for the primary button. Sunken is the recessed fill for code, skeletons, and the offline strip.
13. No radius, no shadow, no gradient. Rules do the separating.

## Enforced in CI

| Check                                        | Where                                         |
| -------------------------------------------- | --------------------------------------------- |
| No arbitrary Tailwind values in `className`  | `node scripts/check-tokens.mjs`               |
| Token text pairs at 4.5:1, light and dark    | `node scripts/check-contrast.mjs`             |
| CSS syntax and unknown at-rules              | `pnpm exec stylelint "apps/web/src/**/*.css"` |
| axe on the study screen                      | `apps/web/e2e/study.spec.ts`                  |
| Dock buttons, Close, and Share at least 44px | `apps/web/e2e/targets.spec.ts`                |

Oxlint stays the JavaScript linter, with zero warnings. These checks are scripts, Stylelint, and Playwright.

## Not enforced in CI yet

- Whether a screen has one focal point.
- Right-to-left layout, 200% text, and 320px overflow. Cover them when you change a screen.
- That Android haptics fire on a device. The code path is gated on the Android user agent.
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

Contrast lint: read `--color-*` from the first `@theme` block, merge the `prefers-color-scheme: dark` overrides, and require 4.5:1 for the text pairs in both themes. A missing dark block fails the build.

Playwright: `study.spec.ts` runs axe. `targets.spec.ts` measures every `[data-dock] button`, plus Close and Share, at a 390 by 844 viewport and fails under 44px. Confidence blocks are also checked at 104px tall and 56px wide.
