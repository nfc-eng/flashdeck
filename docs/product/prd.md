# Flashdeck PRD

Owner: Nicholas Clement. Status: draft v1, November 28, 2026. Repo: https://github.com/nfc-eng/flashdeck (today it holds only a README, so this PRD defines the first build).

## 1. Problem and context

You make a deck to pass a test next week. On Quizlet you hit a paywall on Learn halfway through the second session, and the set you spent an hour typing now sits behind a subscription. Students have said this on Reddit every year since 2020, and in April 2026 Quizlet capped Learn at 20 rounds a month even for paying Plus users. Cram, the other free option with a big shared library, shut down on November 9, 2026 and took its users' sets with it.

Anki solves the scheduling problem and is free on desktop, but making a deck takes setup, sharing means downloading an .apkg file, and the iPhone app costs $24.99. Nobody on the market combines Quizlet's fast creation and link sharing with Anki's scheduling, open source code, and a server you can run yourself.

Flashdeck fills that gap: a mobile web app where you make a deck in under a minute, share it as a short link that anyone can study without an account, and review on a real spaced repetition schedule. You can run it on your own box with one Docker command, or pay for the hosted version.

## 2. Target users

Maya, 16, high school sophomore. She studies on her phone on the bus. Her class shares Quizlet links in a group chat. She wants the swipe deck she already knows, no ads, and no wall before the quiz. She will never make an account unless it saves her something.

Dev, 24, nursing student. He has 2,000 cards in Quizlet and Anki and a licensing exam in four months. He wants a schedule he can trust and a clean import of his Quizlet sets. He would pay $3 to $5 a month for sync and backups.

Ms. Ortiz, middle school Spanish teacher. She makes one vocab deck a week and posts the link in Google Classroom. Her students have school-managed accounts with limits on sign-ups. She needs students to study from the link with zero friction, and she wants a sense of who studied.

Sam, 35, self-hoster. Runs a home server, uses Anki, wants a web flashcard app for the family that keeps data on his own disk. Judges the project by its Docker image, its backup story, and its license.

## 3. Goals and non-goals

Goals for v1:

1. Deck creation faster than Quizlet: 20 term/definition pairs typed on a phone in under 2 minutes, or pasted from a Quizlet export in under 15 seconds.
2. Sharing with no friction: a short link opens straight into study on any phone, with a correct Open Graph preview, and no account needed to study or to finish a session.
3. Study that sticks: think, reveal, swipe right or left, tap a 1 to 5 confidence, and get an FSRS schedule built from those answers.
4. Self-host by default: `docker run` with SQLite, one volume, no external services.
5. A hosted tier that pays for itself: Postgres on Vercel, Stripe wired but off by default.

Non-goals for v1:

- AI card generation, AI tutors, or chat. Quizlet shut down Q-Chat in June 2025; AI features are a cost center and a trust risk. Revisit after v1, and only behind a self-host flag that takes your own API key.
- Native iOS/Android apps. The web app ships as an installable PWA first.
- A public set library or search across everyone's decks. Copyright and moderation load are too high for a solo builder.
- Classes, rosters, and LMS integrations beyond a share link.
- Textbook solutions or homework help.
- Image occlusion and LaTeX. Plan the card model for them but do not build them yet. Cloze cards are in scope (see section 8).

## 4. Success metrics

Measure these on the hosted tier with privacy-respecting, first-party counts. Self-hosted instances send nothing home.

| Metric                                                  | Target at 90 days after launch |
| ------------------------------------------------------- | ------------------------------ |
| Median time from "New deck" to first study session      | under 90 seconds               |
| Share link open to first card flipped                   | 70% of opens                   |
| Share link visitors who finish one full pass            | 40%                            |
| Visitors who duplicate a shared deck into a library     | 10%                            |
| Day-7 return rate for users with a scheduled review     | 35%                            |
| Quizlet paste imports that parse with zero manual fixes | 95%                            |
| Lighthouse mobile performance on a shared deck page     | 90 or higher                   |
| Hosted free-to-paid conversion                          | 2% of monthly active accounts  |
| GitHub stars / Docker pulls                             | 1,000 stars, 5,000 pulls       |

## 5. Jobs to be done and user stories

When I have a test coming, I want to turn my notes into cards fast, so I spend my time studying instead of typing.

- As a student, I can type a term, hit return, type a definition, hit return, and land on the next card's term field without touching the screen.
- As a student, I can paste a Quizlet export (tab between term and definition, new line between cards) and see a preview before I save.
- As a student, I can paste a list using commas, dashes, semicolons, or a custom separator and fix the split in the preview.

When my friend sends a link, I want to study it right away, so I do not lose the moment.

- As a visitor, I open a link and see the first card within 2 seconds on a mid-range phone, with no sign-up prompt.
- As a visitor, I can study the whole deck, finish, and see my result without an account.
- As a visitor, I can tap "Save to my library" and keep my progress, with account creation as the last step.

When I review, I want the app to pick what I'm about to forget, so I can stop guessing.

- As a learner, I swipe right if I got it and left if I did not, then tap a confidence from 1 to 5.
- As a learner, I open the app and see "12 cards due" across all my decks, and one tap starts the review.

When I run my own server, I want the app to stay simple to operate, so it does not turn into a second job.

- As a self-hoster, I run one container, mount one volume, and get a working app with accounts and sharing.
- As a self-hoster, I can back up by copying one SQLite file, and I can export everything as JSON or CSV.

## 6. Functional requirements

P0 ships in v1. P1 follows within the next two releases. P2 waits for demand.

### Deck creation and import

| ID  | Requirement                                                                                                                       | Priority |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | -------- |
| C1  | Rapid entry editor: term field, definition field, return moves forward, new card appended automatically, autosave on every change | P0       |
| C2  | Bulk paste with separator auto-detect (tab, comma, dash, semicolon, custom) and a live preview showing parsed and skipped rows    | P0       |
| C3  | Quizlet export import: tab and new line defaults, plus Quizlet's custom row separator for multi-line definitions                  | P0       |
| C4  | CSV/TSV file import and export                                                                                                    | P0       |
| C5  | Swap term and definition for a whole deck                                                                                         | P0       |
| C6  | Reorder, delete, and undo in the editor                                                                                           | P0       |
| C7  | Images on cards (upload, paste from clipboard)                                                                                    | P1       |
| C8  | Anki .apkg import (basic note types)                                                                                              | P1       |
| C9  | Text-to-speech per side, using the browser's speech API                                                                           | P1       |
| C10 | Markdown in card text (bold, lists, code)                                                                                         | P1       |
| C11 | Cloze cards                                                                                                                       | P0       |
| C12 | Image occlusion                                                                                                                   | P2       |

### Sharing

| ID  | Requirement                                                                                             | Priority |
| --- | ------------------------------------------------------------------------------------------------------- | -------- |
| S1  | Short share link, about 8 characters, created on first share                                            | P0       |
| S2  | Shared deck page renders on the server with Open Graph title, card count, and a generated preview image | P0       |
| S3  | Study a shared deck without an account; progress stored on the device                                   | P0       |
| S4  | "Save to my library" duplicates the deck and moves device progress into the new account                 | P0       |
| S5  | Native share sheet on mobile (Web Share API), copy-link fallback on desktop                             | P0       |
| S6  | Deck visibility: private, unlisted link, or public on your profile                                      | P0       |
| S7  | QR code for a share link, for teachers projecting in class                                              | P1       |
| S8  | Link owner sees anonymous study counts (opens, completions)                                             | P1       |
| S9  | Collaborative editing with an edit link                                                                 | P2       |

### Study

| ID  | Requirement                                                                                                                                                                | Priority |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| T1  | Flashcard mode: think, tap to reveal, swipe right for "got it" or left for "didn't get it", with buttons that do the same thing. The answer always shows before the swipe. | P0       |
| T2  | Confidence tap from 1 to 5 after each swipe, one tap, mapped to FSRS grades per section 8                                                                                  | P0       |
| T3  | FSRS scheduler (ts-fsrs), desired retention default 90%, slider 80% to 95%                                                                                                 | P0       |
| T4  | Daily review queue shuffled across all decks, with a due count, daily caps, and a "done for today" state                                                                   | P0       |
| T5  | Cram mode for a test tomorrow: loop missed cards until all are right, no schedule impact by default                                                                        | P0       |
| T6  | Undo last swipe                                                                                                                                                            | P0       |
| T7  | Type-the-answer mode with fuzzy matching, an "I was right" override, and a sure/not sure tap before the reveal                                                             | P1       |
| T8  | "Explain it in your own words" or "Give an example" prompts with the triggers and caps in L11; answers saved on the card as a personal note                                | P1       |
| T9  | Mixed review mode across chosen decks (cross-deck shuffle of due cards is already P0)                                                                                      | P1       |
| T10 | Multiple choice and match modes, free and unlimited                                                                                                                        | P1       |
| T11 | Per-deck stats: retention, cards due by day, hardest cards                                                                                                                 | P1       |
| T12 | FSRS parameter tuning from your own review history; calibration view is L14                                                                                                | P2       |

### Accounts, sync, and self-hosting

| ID  | Requirement                                                                 | Priority |
| --- | --------------------------------------------------------------------------- | -------- |
| A1  | Email magic link sign-in; optional passkey                                  | P0       |
| A2  | Single Docker image, SQLite at /data, runs with no env vars beyond a secret | P0       |
| A3  | Full export (JSON with review history, plus CSV per deck) and full import   | P0       |
| A4  | Offline study as an installable PWA, syncing reviews when back online       | P1       |
| A5  | Admin settings for self-hosters: open or invite-only sign-up                | P1       |
| A6  | OAuth sign-in (Google, GitHub)                                              | P2       |

### Hosted tier

| ID  | Requirement                                                          | Priority |
| --- | -------------------------------------------------------------------- | -------- |
| H1  | Postgres on Vercel via the same data layer as SQLite                 | P0       |
| H2  | Stripe billing behind a feature flag, off by default                 | P1       |
| H3  | Plan limits enforced only on storage and media, never on study modes | P0       |

## 7. UX principles and key flows

Principles:

1. Thumbs first. Every primary action sits in the bottom third of the screen. Study works one-handed.
2. Zero walls before value. No sign-up, cookie wall, or upsell before the first card on a shared link.
3. Keyboard flow on creation. Return always moves forward. No modal ever interrupts typing.
4. Every gesture has a button. Swipes are fast paths, never the only path, so screen readers and switch users can study too.
5. Your data stays yours. Export sits one tap away from every deck.
6. Study modes are free forever, on the hosted tier and self-hosted.

Flow: create a deck on a phone.
Home, tap "New deck". The cursor lands in the title. Return moves to card 1 term. Type, return, type definition, return, and card 2 appears with the cursor in its term. A "Paste a list" button above the keyboard opens bulk import with a preview. "Done" saves and offers two buttons: Study now, Share.

Flow: open a shared link.
Link preview in iMessage or WhatsApp shows the deck title, card count, and creator. Tap opens the deck page with the first card already on screen and a "Start" button pinned at the bottom. Study runs fully offline after the first load. At the end, a summary shows cards got, cards missed, and two actions: Study missed cards, Save to my library. Saving asks for an email only at this step.

Flow: study with swipe and confidence.
Card shows the term. You think of the answer, then tap to reveal; the answer always shows. Swipe right or left; the card leaves the screen in the swipe direction. A row of five confidence buttons slides up, labeled 1 (guessed) to 5 (instant). One tap records the review and shows the next card. If you skip the rating, the app records 3 for a right swipe and 1 for a left swipe. Missed cards and new cards come back later in the same session. A confident miss shows a short "you were sure" note and returns a few cards later.

Flow: daily review.
Home shows "Due today: 34 cards, about 6 minutes". One tap starts a mixed queue. When the queue is empty, the app says so and offers to learn new cards from a chosen deck.

## 8. Learning science

This section draws on the companion report, [Flashdeck: memory techniques and what to build first](https://cursor.com/canvas/store-cd466b2d-f4cf-43fa-b37c-928435bc324e/5b2ad043-a996-439e-ae6f-d0f4caeed9bd), which has the full evidence tables and source list.

### What the evidence says

Two techniques carry most of the benefit, and they are already Flashdeck's core loop. Dunlosky and colleagues reviewed ten study techniques and rated only practice testing and distributed practice as high utility ([Dunlosky et al., 2013](https://doi.org/10.1177/1529100612453266)). Testing beats restudying (g about 0.50 across 159 effects), and feedback after the attempt nearly doubles the gain, 0.73 with feedback against 0.39 without ([Rowland, 2014](https://pubmed.ncbi.nlm.nih.gov/25150680/)). Dropping a card from testing after one correct answer cut one-week recall from about 80% to about 35% ([Karpicke and Roediger, 2008](https://www.science.org/doi/10.1126/science.1152408)).

Spacing works across hundreds of studies ([Cepeda et al., 2006](https://pubmed.ncbi.nlm.nih.gov/16719566/)), and the best gap grows with how long you need to remember ([Cepeda et al., 2008](https://pubmed.ncbi.nlm.nih.gov/19076480/)). FSRS models each card's stability, difficulty, and recall probability and schedules the next review when predicted recall drops to your target. On the open benchmark of about 350 million reviews, FSRS-6 predicts recall far better than Anki's SM-2 (log loss 0.346 against 0.616) ([srs-benchmark](https://github.com/open-spaced-repetition/srs-benchmark)).

Interleaving helps most when cards are examples of categories that look alike; one classroom trial with 787 students found d = 0.83 on a one-month math test ([Rohrer et al., 2020](https://doi.org/10.1037/edu0000367); [Kornell and Bjork, 2008](https://pubmed.ncbi.nlm.nih.gov/18578849/)). Self-explanation prompts have moderate evidence (g about 0.55 across 64 studies, [Bisra et al., 2018](https://doi.org/10.1007/s10648-018-9434-x)) but cost real effort. Errors made with high confidence get corrected more often once you see the answer ([Butterfield and Metcalfe, 2001](https://pubmed.ncbi.nlm.nih.gov/11713883/)), so a confident miss is worth a quick retest.

Two traps matter for a swipe app. Students who grade their own answers are lenient, stop too early, and remember less ([Dunlosky and Rawson, 2012](https://doi.org/10.1016/j.learninstruc.2011.08.003)). And confidence rated while the answer is on screen runs higher than real recall ([Koriat and Bjork, 2005](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/07/Koriat_RBjork_2005.pdf)). Learners also judge the effective methods as worse: in Kornell and Bjork (2008), 78% preferred massed study after their own results showed the opposite. A one-line note that a hard session is working belongs in the interface.

### How a swipe and a confidence tap become an FSRS grade

| Swipe | Confidence | Grade sent to FSRS | What else happens                                                                                               |
| ----- | ---------- | ------------------ | --------------------------------------------------------------------------------------------------------------- |
| Left  | 1 or 2     | Again              | Show the answer. The card returns later in this session.                                                        |
| Left  | 3 to 5     | Again              | Confident error. A short note that you were sure; retest later in this session; eligible for an explain prompt. |
| Right | 1 or 2     | Hard               | Shaky but correct. Shorter interval; eligible for an explain prompt.                                            |
| Right | 3 or 4     | Good               | Normal scheduling.                                                                                              |
| Right | 5          | Easy               | Counts as Easy only after two earlier successful recalls of the card; otherwise Good.                           |

FSRS takes four grades, so the five confidence levels collapse into them. Store the raw 1 to 5 value regardless, for calibration and for changing the mapping later.

### Requirements

| ID  | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                | Priority               |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| L1  | FSRS through ts-fsrs (MIT). Desired retention default 90%, slider from 80% to 95%, with one sentence on the trade-off between retention and daily workload. Ship default parameters.                                                                                                                                                                                                                                       | P0                     |
| L2  | Commit before reveal: the card shows the prompt, you think (or type), then reveal. The answer shows after every attempt, right or wrong.                                                                                                                                                                                                                                                                                   | P0                     |
| L3  | Swipe and confidence mapping as in the table above.                                                                                                                                                                                                                                                                                                                                                                        | P0                     |
| L4  | Full review log from the first release: card_id, user_id, reviewed_at, swipe, raw confidence, grade, mode, elapsed_ms, state before (stability, difficulty, due), predicted retrievability. Scheduling state is derived from the log.                                                                                                                                                                                      | P0                     |
| L5  | New cards repeat inside the session until recalled once or twice, then graduate to spaced reviews ([Rawson and Dunlosky, 2011](https://pubmed.ncbi.nlm.nih.gov/21707204/)). Cards stay in rotation after correct answers.                                                                                                                                                                                                  | P0                     |
| L6  | Daily caps on new cards and reviews, and a clear "done for today" state.                                                                                                                                                                                                                                                                                                                                                   | P0                     |
| L7  | Due reviews shuffle across decks by default.                                                                                                                                                                                                                                                                                                                                                                               | P0                     |
| L8  | Card editor nudges one fact per card and supports cloze cards and an optional image kept beside the text.                                                                                                                                                                                                                                                                                                                  | P0 (cloze), P1 (image) |
| L9  | Cram mode labels itself as cramming and does not write to the FSRS schedule unless you opt in.                                                                                                                                                                                                                                                                                                                             | P0                     |
| L10 | Typed-answer mode with fuzzy matching, a manual "I was right" override, and a one-tap sure/not sure before the reveal.                                                                                                                                                                                                                                                                                                     | P1                     |
| L11 | Explain-it or give-an-example prompts, triggered only by a confident miss, a card with 3 or more lapses, or a right swipe rated 1 or 2. At most 1 per 10 cards and about 3 per session, held for an optional end-of-session pass, one tap to skip, never on a card's first exposure, cooldown of several days per card. After 3 skips in a row, stop prompting in that deck for a while. Global and per-deck off switches. | P1                     |
| L12 | Mixed review mode across chosen decks, grouping look-alike categories for discrimination practice.                                                                                                                                                                                                                                                                                                                         | P1                     |
| L13 | Leech detection: flag cards that keep failing and offer to split or rewrite them before asking for more effort.                                                                                                                                                                                                                                                                                                            | P1                     |
| L14 | Calibration view: how often cards you rated 5 were right on the next review. None of the major apps show this.                                                                                                                                                                                                                                                                                                             | P1                     |
| L15 | Exam-date mode that lands a final review shortly before the test.                                                                                                                                                                                                                                                                                                                                                          | P2                     |
| L16 | Per-user FSRS parameter tuning from the review log, pretest mode for new decks, and a mnemonic field on cards.                                                                                                                                                                                                                                                                                                             | P2                     |

### Where the evidence is thin

- The common claim that FSRS needs 20 to 30% fewer reviews comes from simulations, and the FSRS author attributes much of it to people moving from a high accidental retention to a 90% target. Do not put a savings number in marketing copy.
- The benchmark scores prediction of recall, and SM-2 was never built to output probabilities, so the comparison flatters FSRS somewhat.
- Nobody has tested the Feynman technique directly as a named method; its parts are the self-explanation and retrieval findings above.
- Session length and daily caps have little direct evidence. The caps here follow Anki and similar apps and aim at adherence.
- The 90% retention default is a workload choice, not a proven optimum for people.
- Most of this research is lab work with adults and short materials.

## 9. Technical approach and architecture

Framework decision: stay on Next.js App Router with Tailwind CSS v4.

Why: shared deck links need server rendering and Open Graph previews, and Next.js covers both with `generateMetadata` and `next/og` ([metadata and OG images](https://nextjs.org/docs/app/getting-started/metadata-and-og-images)). Vercel's free tier supports it first-class ([Vercel full-stack frameworks](https://vercel.com/docs/frameworks/full-stack)). Self-hosting runs through `next start` in Docker with an official guide ([self-hosting](https://nextjs.org/docs/app/guides/self-hosting)). React has the largest contributor pool, which matters for an open-source project. Tailwind v4 has a direct Next.js setup ([Tailwind framework guides](https://tailwindcss.com/docs/installation/framework-guides)).

Alternatives considered: SvelteKit is the closest rival, with smaller bundles and a clean adapter-node, but switching mid-build costs more than it saves. Nuxt is a good Vue option. React Router framework mode has thinner Vercel support. Astro fits content sites better than app-heavy UI. A Vite SPA cannot serve link previews without extra work. TanStack Start is still young. Accepted trade-offs: a heavier client bundle and React Server Components complexity.

Architecture:

- App: Next.js App Router. Server components for deck pages and share pages; client components for the editor and the study session.
- Data layer: Drizzle ORM with two drivers, SQLite (better-sqlite3 or libSQL) for self-host and Postgres (Neon via the Vercel Marketplace) for hosted. One schema, one migration set, CI tests against both.
- Tables: users, decks, cards, share_links, reviews (append-only log), card_state (FSRS derived state), sessions, media.
- Scheduler: ts-fsrs (MIT, actively maintained) running on both client and server, so anonymous study on a shared link can schedule locally in IndexedDB and upload on "Save to my library".
- Offline: service worker caches the app shell and opened decks; reviews queue in IndexedDB and sync with idempotent event IDs.
- Auth: Auth.js or Better Auth with email magic links; SMTP config for self-hosters, with a console-log fallback in dev.
- Media: local disk under /data/media for self-host; Vercel Blob for hosted.
- Share IDs: random base62, 8 characters, separate from internal IDs so links can be revoked.
- Packaging: multi-stage Dockerfile with `output: "standalone"`, a non-root user, a healthcheck, and a single /data volume. Docker Compose example in the repo.
- Config: `FLASHDECK_MODE=selfhost|hosted`, `DATABASE_URL`, `BILLING_ENABLED=false`.
- License: AGPL-3.0 for the app keeps hosted forks open, matching Scholarsome and Anki's server code. MIT is the alternative if you want maximum reuse. Decide before the first external contribution.

## 10. Self-host vs hosted tier and monetization

Self-hosted: free, every feature, no telemetry, no license keys. This is the default path in the README.

Hosted free: unlimited decks and cards, every study mode, sharing, sync across devices. Limits apply only to media storage (for example 100 MB) and to nothing in study.

Hosted paid (suggested $3/month or $24/year): more media storage, automatic daily backups with history, custom profile URL, priority support, and future features with real running costs such as text-to-speech voices beyond the browser default. Price below Quizlet Plus ($35.99/year) and Mochi Pro ($5/month billed annually).

Rule written into the README: Flashdeck will never put a study mode, a scheduling feature, or export behind payment. This rule is the pitch against Quizlet, and breaking it later would cost more trust than it earns.

Stripe ships wired up with Checkout and the customer portal, behind `BILLING_ENABLED`, off by default.

## 11. Privacy and data

- Anonymous study stores progress on the device only. The server logs a share link open as a count, with no IP retention beyond standard request logs.
- No third-party ads or trackers. Hosted analytics are first-party and cookieless.
- Users under 13 are a real audience through teachers. The hosted tier must not require accounts for students and must not collect personal data from anonymous visitors, which keeps COPPA exposure low. Get a short legal review before marketing to schools.
- Delete account removes all decks, reviews, and media within 30 days, including backups.
- Full export available at any time, in open formats.
- Shared decks show the creator's display name only.

## 12. Competitive positioning

For students and self-learners who want Quizlet's speed without the paywall, Flashdeck is an open-source flashcard app that makes a deck in a minute, shares it with a link anyone can study, and schedules reviews with FSRS. Quizlet charges for its study modes; Anki makes creating and sharing slow. Flashdeck keeps every study mode free and runs on your own server if you want it to.

One-line pitch: Make a deck in a minute. Share it with a link. Study it free, forever.

## 13. UI quality bar

Drawn from the no-ai-design-slop guidelines. Apply these to every screen before merge.

- One focal point per screen and one primary action per flow. In study, the card is the focal point; on the editor, the next empty field is.
- The flashcard is the only object that looks like a card. The deck behind it is two layers of that same object. Code sits in a sunken block with a left rule.
- No decorative gradients, glows, glass panels, or icon tiles. Every color needs a job: right, wrong, due, selected.
- Motion explains state only: the card follows a drag, snaps back, or leaves after a confidence tap. The confidence row does not animate. Reduced motion is a short fade with no tilt and no translation.
- Design every state: empty library, zero cards due, loading deck, offline, failed import row, revoked link, sync conflict.
- Text must never clip or overflow. Test with long definitions, 200-character terms, right-to-left languages, and 200% text size.
- Reading text is at least 16px. Labels, intervals, and helper text are at least 14px. Touch targets are at least 44 by 44 px, and the dock clears the home indicator.
- No invented proof: no fake user counts, testimonials, or star ratings on the landing page. Show the real app instead.
- Check rendered screens at 360px, 390px, and 768px widths before calling a UI task done.

## 14. Risks and open questions

Risks:

- Quizlet blocks or changes export. Mitigation: paste-based import depends only on the text you copy, which Quizlet documents for sets you created. Quizlet does not let you export sets you copied from other users, so many users will need to retype or find the original creator.
- Copyright on shared decks built from textbooks. Mitigation: unlisted links by default, a DMCA contact, no public search in v1.
- Spam and abuse on anonymous share links. Mitigation: rate limits on deck creation, report button, admin hide.
- Two database drivers drift apart. Mitigation: one Drizzle schema, CI runs the full test suite on SQLite and Postgres.
- FSRS feels opaque. Mitigation: show the next review date after each answer and a one-screen explanation.
- Learners rate spaced, interleaved sessions as worse even when they work. Mitigation: a one-line note after hard sessions and, later, the calibration view.
- Solo maintainer load. Mitigation: narrow v1 scope, good-first-issue labels, contributor docs.

Open questions:

1. The confidence tap appears after both swipes, because a confident miss is the most useful signal (section 8). Test whether the extra tap on left swipes slows sessions enough to hurt completion.
2. AGPL or MIT?
3. Does the hosted tier need teacher features (class view of who studied) to grow, or is the share link enough?
4. Should anonymous visitors on a shared link get spaced repetition reminders through a PWA install without an account?
5. Which domain and short-link host? A short domain helps sharing in group chats.

## 15. Milestones and release plan

| Milestone      | Scope                                                                                                                                        | Target  |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| M0 Foundations | Next.js + Tailwind v4 scaffold, Drizzle schema for SQLite and Postgres, Dockerfile, CI on both databases, auth                               | Week 2  |
| M1 Create      | Rapid entry editor, bulk paste with preview, Quizlet import, CSV export                                                                      | Week 4  |
| M2 Share       | Short links, SSR deck page with OG image, anonymous study, Save to my library, Web Share                                                     | Week 6  |
| M3 Study       | Reveal-then-swipe + confidence, ts-fsrs scheduling, in-session repeats, cross-deck queue with daily caps, cram mode, undo, review log, cloze | Week 8  |
| Public beta    | Hosted on Vercel, self-host docs, launch posts in r/quizlet, r/Anki, r/selfhosted, Hacker News; Cram migration guide                         | Week 9  |
| M4 Retain      | Typed answers, selective explain/example prompts, mixed review, leech detection, calibration view, images, stats, PWA offline                | Week 12 |
| M5 Monetize    | Stripe flag on for hosted, storage limits, backups, Anki import                                                                              | Week 14 |

## Appendix A. Market research

### Quizlet

Plans (from Quizlet's upgrade page as captured by [Everstood, November 2026](https://everstood.com/teardowns/quizlet) and [Quizlet's subscription help](https://help.quizlet.com/hc/en-us/articles/360041181691-Subscribing-to-Quizlet)):

| Plan           | Price                      | Notes                                                                                       |
| -------------- | -------------------------- | ------------------------------------------------------------------------------------------- |
| Free           | $0                         | Unlimited sets, ads, Flashcards and Match, one free Test per set, a Learn trial, limited AI |
| Plus           | $7.99/month or $35.99/year | No ads, offline, 20 Learn rounds a month, 3 practice tests a month                          |
| Plus Unlimited | $9.99/month or $44.99/year | Removes the Learn and practice test caps, adds study paths and progress                     |
| Family         | $83.99/year                | Up to 5 accounts                                                                            |

Study modes: Flashcards (free, swipe right for Know, left for Still learning on mobile, per [Quizlet's study tips](https://quizlet.com/blog/7-tips-and-tricks-for-studying-on-quizlet)), Learn (adaptive, paid after a trial), Test ([one free per set](https://help.quizlet.com/hc/en-us/articles/360030642972-Studying-with-Test)), Match (free). Students in a teacher's class get Learn and Test free on that class's sets. Quizlet also has a separate spaced repetition feature that turns on only for sets of 100 or more terms ([Quizlet spaced repetition](https://quizlet.com/features/spaced-repetition)).

AI: Q-Chat launched in 2023 and [ended in June 2025](https://quizlet.com/blog/meet-q-chat). Magic Notes became Study Guides in 2024. Current AI tools include practice tests, study guides, a PDF summarizer, an AI flashcard maker, and homework help ([Quizlet AI tools](https://quizlet.com/features/ai-study-tools)).

Creation and sharing: import accepts comma, tab, or dash between term and definition and new line or semicolon between cards ([import help](https://help.quizlet.com/hc/en-us/articles/360029977151-Creating-sets-by-importing-content)). Export copies text only, only for sets you created, and drops images ([export help](https://help.quizlet.com/hc/en-us/articles/360034345672-Exporting-your-sets)). Copying a public set built with Plus features requires Plus ([Blooket's import guide](https://help.blooket.com/hc/en-us/articles/16015183359511-How-to-Import-Questions-from-Quizlet-into-Blooket)).

Complaints: Learn and Write moved behind Plus in 2020 to 2022 ([r/quizlet, 2020](https://www.reddit.com/r/quizlet/comments/ix8tvj/did_quizlet_put_the_learn_function_behind_their/); [r/quizlet, 2022](https://www.reddit.com/r/quizlet/comments/w4hj5w/i_am_extremely_disappointed_and_saddened_with/)). In April 2026 Plus subscribers hit a Learn limit mid-session with no notice and were told to buy Unlimited ([r/quizlet, April 2026](https://www.reddit.com/r/quizlet/comments/1sim43g/a_final_rant_and_goodbye_and_mega_you_to_quizsht/)). Students say the locks land right before midterms, when they have no time to switch, and name Knowt, RemNote, and Anki as escapes ([r/CollegeRant, April 2026](https://www.reddit.com/r/CollegeRant/comments/1sb449x/best_alternatives_to_quizlet_locking_everything/)). Other recurring complaints: ads on the free plan, and feeling locked in because years of sets live on Quizlet.

### Other apps

| App        | Model                                                                  | Pricing                                                                                                                               | Scheduling                                                                                  | Sharing                        | Self-host                                                                          | Notes                                                                                                                                                                                                                                                                                 |
| ---------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Anki       | Open source (AGPL), desktop + AnkiWeb, AnkiDroid free, AnkiMobile paid | Free; [AnkiMobile $24.99 once](https://apps.apple.com/us/app/ankimobile-flashcards/id373493387)                                       | SM-2 variant or FSRS since [23.10](https://docs.ankiweb.net/releases/changes/changes/23.10) | Shared deck downloads (.apkg)  | [Sync server](https://docs.ankiweb.net/manual/sync-server), advanced users only    | Best scheduler, slow and dated creation UX, no link-to-study                                                                                                                                                                                                                          |
| Mnemosyne  | Open source desktop                                                    | Free                                                                                                                                  | Own SM-2 style algorithm                                                                    | File export                    | Sync and web review server ([GitHub](https://github.com/mnemosyne-proj/mnemosyne)) | Small, research-oriented, last push April 2026                                                                                                                                                                                                                                        |
| Mochi      | Closed, local-first, Markdown                                          | [Free; Pro $5/month billed annually](https://www.mochi.cards/pricing/)                                                                | SM-2 style, FSRS option                                                                     | Publish decks is Pro only      | No                                                                                 | No account needed for local use                                                                                                                                                                                                                                                       |
| RemNote    | Closed, notes + cards                                                  | [Free; Pro $96/year; Pro+AI $216/year](https://www.remnote.com/pricing)                                                               | Own SRS, FSRS option                                                                        | Limited                        | No                                                                                 | Strong for notes-first study, heavy for quick decks                                                                                                                                                                                                                                   |
| Brainscape | Closed                                                                 | [Free; Pro $7.99/month](https://www.brainscape.com/pricing)                                                                           | Confidence-based repetition, 1 to 5 rating                                                  | Share decks free               | No                                                                                 | Closest to Flashdeck's 1 to 5 rating; images and reverse cards are paid                                                                                                                                                                                                               |
| Knowt      | Closed, Quizlet clone with AI                                          | [Free; Ultra $24.99/month or $149.99/year](https://help.knowt.com/en/articles/16905163-what-s-included-in-the-free-plan-for-students) | Spaced repetition mode                                                                      | Public library, Quizlet import | No                                                                                 | Learn and Practice Test free on your own sets; ads on free plan; monetizes AI                                                                                                                                                                                                         |
| Cram       | Closed                                                                 | Was free                                                                                                                              | Leitner-style Cram mode                                                                     | Large public library           | No                                                                                 | [Retired November 9, 2026](https://cram-support.zendesk.com/hc/en-us/articles/44009761289623-Important-Update-Cram-is-Retiring-Everything-You-Need-to-Know); a 2026 redesign had already broken offline study ([ProdApps review](https://productivity-apps.com/apps/cram-flashcards)) |
| StudyStack | Closed                                                                 | [Free with ads; Pro $10/year](https://www.studystack.com/upgrade)                                                                     | Basic                                                                                       | Public stacks                  | No                                                                                 | Dated UI, many game modes                                                                                                                                                                                                                                                             |

### Open-source projects on GitHub (activity checked November 28, 2026)

| Project                                                                                                          | Stars | License             | What it is                                                              |
| ---------------------------------------------------------------------------------------------------------------- | ----- | ------------------- | ----------------------------------------------------------------------- |
| [ankitects/anki](https://github.com/ankitects/anki)                                                              | 33k   | AGPL-3.0 and others | The reference SRS app                                                   |
| [ankidroid/Anki-Android](https://github.com/ankidroid/Anki-Android)                                              | 12k   | GPL-3.0             | Android client for Anki                                                 |
| [open-spaced-repetition/ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)                              | 900   | MIT                 | TypeScript FSRS, the library Flashdeck should use                       |
| [hwgilbert16/scholarsome](https://github.com/hwgilbert16/scholarsome)                                            | 800   | AGPL-3.0            | Self-hosted Quizlet alternative (Angular + NestJS), last push June 2026 |
| [kirill-markin/flashcards-open-source-app](https://github.com/kirill-markin/flashcards-open-source-app) (Nibomo) | 120   | MIT                 | AI flashcards with FSRS, native apps and web                            |
| [st3v3nmw/obsidian-spaced-repetition](https://github.com/st3v3nmw/obsidian-spaced-repetition)                    | 2.6k  | MIT                 | SRS inside Obsidian notes                                               |
| [mnemosyne-proj/mnemosyne](https://github.com/mnemosyne-proj/mnemosyne)                                          | 600   | Custom              | Desktop SRS with a sync server                                          |

Search on "quizlet alternative" turns up a dozen tiny repos from 2026 (LibreLearn, StudyDeck, studyroom), most with under 5 stars. No open-source project today pairs Quizlet-style creation and link sharing with FSRS and a one-container self-host.

### Gaps Flashdeck can win

1. Free study modes, stated as a permanent rule. Quizlet meters Learn; Knowt keeps study free but funds itself with ads and AI upsells.
2. Study from a link without an account, offline after first load. Anki has no link-to-study at all.
3. Quizlet paste import that handles the export format, including multi-line cards, with a preview.
4. A home for Cram refugees, who lost their sets this month and are looking now.
5. One-container self-host with SQLite. Anki's docs call its sync server an advanced feature, and Scholarsome, the closest self-hosted Quizlet-style web app, has not pushed since June 2026.
6. A modern scheduler (FSRS) behind Quizlet's familiar swipe, with Brainscape's 1 to 5 confidence on top.
7. Portable data: full export with review history, which Quizlet does not offer for copied sets or images.

## 16. Persona: working software engineer

Alex, 29, writes JavaScript and TypeScript during the day and studies on a phone between deploys. The cards are language gotchas, API edge cases, and snippets from the code review that just landed. Alex wants the same FSRS schedule as a vocab deck, a way to predict what a snippet prints, and a way to spot a mutated bug, without sending that code to a server. A shared link still has to open with no account. Progress from the train ride has to be there when the laptop is back online.

## 17. Many Faces and Run It

Many Faces gives one card several prompts. The built-in kinds are reverse, cloze, and pick-one. A code card can also ask for the printed output or for the bug in a mutated snippet. Each card keeps a single FSRS schedule. The review log records which face was shown.

One review in five is a holdout: the original term and definition, chosen with a fresh random roll for that review. The other reviews pick a variant, weighted toward kinds this learner misses. The holdout is how `/measure` tells whether a variant helps recall of the original card.

Run It is the code-card path for Alex. Snippets run in QuickJS inside a web worker, with a one-second cap and no network. Predict-the-output compares the typed answer with the sandbox output. Spot-the-bug shows an AST mutant that prints something else. The app ships a seed deck of JavaScript gotchas, and seeding it twice for the same owner returns the same deck. `/measure` compares recall on holdout reviews with recall on variants. The all-learner table is limited to `ADMIN_EMAILS` or `ADMIN_TOKEN`. Each person still sees their own stats.
