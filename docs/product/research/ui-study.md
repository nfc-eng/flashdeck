# Study UI research

Source: the UI study canvas (November 28, 2026). The build follows Direction A. Scores below are the paper scores from that canvas, using the default weights. They will move once a prototype is re-scored with people.

## The short version

Build Direction A first. The swipe commits "got it" or "didn't get it". A five-button rating strip then appears in the bottom third, in the same spot for every card. One tap rates and advances. Undo stays on screen. Every swipe has a button twin.

On the default weights, Direction A scores 84.2 out of 100. The next direction scores 76.2. The best existing app in the matrix scores 70.2.

- Swipe plus a 1 to 5 rating is three actions per card: flip, swipe, tap. Quizlet and Brainscape need two. The third tap has to cost almost nothing.
- About half of phone users touch with one hand, and grips change (Hoober, 1,333 people: 49% one hand, 36% cradled, 15% two hands). Put the main controls in the bottom third and keep the layout symmetric.
- WCAG 2.2 requires a non-swipe, non-drag way to do every swipe. The button twin is a requirement.
- Mis-swipes happen. Undo is one tap and sits on its own row, away from the rating strip.
- Five rating buttons are cheap. The hard part is meaning. Labels are No idea, Close, Shaky, Solid, and Locked in, with the next review time under each.
- Letting swipe distance set the confidence is fast on paper and weak on accessibility. It stays a later opt-in.
- Quizlet's weak spots in the matrix are cost and noise. A quiet study screen is part of the pitch.

## What the research changes in the screen

| Topic                 | Finding                                                                                                                                                                | What the screen does                                                                                                |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Fitts and thumb zones | Time to hit a target grows with distance and shrinks with width. Apple asks for 44 by 44 pt. Material asks for 48 by 48 dp. About 11% of taps come from the left hand. | Flip, rating, and undo sit in the bottom third. Dock buttons are at least 44 px. The layout is symmetric.           |
| Gesture fallbacks     | WCAG 2.5.1 needs a single-pointer alternative to a swipe. WCAG 2.5.7 needs a no-drag alternative.                                                                      | After the flip, Didn't get it and Got it do what the swipes do. The drag shows a label and a tint, not color alone. |
| Accidental swipes     | A release below the threshold should snap back. Undo has to be obvious.                                                                                                | Threshold is 25% of the card width, or a flick. Undo is its own 44 px row above the strip.                          |
| Rating meaning        | People need words, not only numbers. Brainscape publishes a help article on when to press 5.                                                                           | Each button shows the number, the word, and the next interval.                                                      |
| Motion                | `prefers-reduced-motion` has to have a static path.                                                                                                                    | The exit becomes a short fade. Tilt drops out.                                                                      |
| Haptics               | A tick can mark the threshold. Vibration is not universal.                                                                                                             | `navigator.vibrate(10)` runs on Android only, at the threshold and on a rating.                                     |

## Three directions

All three share the card, the flip, and the retention prompts. They differ in the rating step.

### Direction A: swipe, then rate in the dock

The card fills the top two-thirds. The dock fills the bottom third. Undo sits on its own row. Show answer is full width. After the swipe, five equal buttons appear. Drag right past 25% of the card width, or flick, to commit Got it. Drag left for Didn't get it. Release early and the card snaps back. Keys 1 to 5 rate. There is no timer.

The weak point is three actions per card. If that feels slow in testing, Direction C's auto-confirm can become a setting.

This is the direction in the app.

### Direction B: depth swipe

Direction sets right or wrong. Distance sets confidence in five bands, with tick marks on the bottom edge. There is no separate rating step. The fallback is Direction A's strip, required for a screen reader or switch.

The weak point is aiming. Five bands inside 60% of a 360 px screen leave about 40 px each, with no visible target. A mis-release writes the wrong rating. The accessibility score also hits the matrix cap. Hold this until there is data on mis-swipes.

### Direction C: swipe with a timed default

Same as A, but one button is pre-selected: 4 after Got it, 1 after Didn't get it. A ring fills over 1.5 seconds. Doing nothing saves the default.

The weak point is the timer. WCAG 2.2.1 wants an adjustable limit on silent timers. People accept defaults, so the confidence data drifts toward 4 and the scheduler learns less. Ship this only as an opt-in with an adjustable delay.

## Scores

Default weights. These are paper designs.

| Criterion             | Weight | Quizlet | Anki | Brainscape | Direction A | Direction B | Direction C |
| --------------------- | ------ | ------- | ---- | ---------- | ----------- | ----------- | ----------- |
| Learnability          | 8      | 5       | 2    | 4          | 4           | 2           | 4           |
| Swipe ergonomics      | 12     | 4       | 4    | 4          | 4           | 3           | 4           |
| Rating ergonomics     | 14     | 2       | 4    | 4          | 4           | 3           | 3           |
| Accessibility         | 12     | 3       | 3    | 3          | 5           | 2           | 3           |
| Mobile-first layout   | 9      | 4       | 3    | 4          | 5           | 4           | 5           |
| Visual clarity        | 8      | 4       | 3    | 4          | 4           | 3           | 4           |
| Feedback and recovery | 10     | 3       | 5    | 3          | 5           | 3           | 4           |
| Speed to study        | 10     | 3       | 2    | 3          | 3           | 5           | 5           |
| Motivation, low noise | 5      | 3       | 3    | 3          | 4           | 3           | 4           |
| Retention-prompt fit  | 12     | 2       | 3    | 3          | 4           | 3           | 3           |

A score of 1 or 2 on accessibility or on feedback and recovery caps the total. Direction B hits that cap.

Direction A leads under the default weights, under an accessibility-first weighting, and under a speed-first weighting. Under speed-first it beats Direction C by about 2 points (81.0 against 79.0). Speed is the thing to watch in user testing.

## What the prototype implements

- Card in the top two-thirds, dock in the bottom third, with safe-area padding.
- Pointer events, `touch-action: pan-y`, a 25% threshold or a flick, snap-back, and a label while dragging.
- Button twins for both swipes.
- Five buttons: No idea, Close, Shaky, Solid, Locked in. No timer.
- Undo on its own row. It restores the card on screen and appends a revert row on the server.
- Reduced motion drops the tilt. Haptics are Android-only.
- Rounds of 15 cards, then a one-screen summary, then a clear done state.
