# Memory techniques and what to build first

Source: the memory-techniques canvas (November 28, 2026) and the companion memory report it summarizes. This note keeps the findings the scheduler and the study loop are built on.

## Bottom line

Dunlosky et al. (2013) rated practice testing and distributed practice as the only two high-utility techniques out of ten. A flashcard app that schedules reviews and makes every review a real recall attempt gets most of the available benefit. Extra prompts cost the learner effort, so they stay rare.

1. Use FSRS through ts-fsrs. Default desired retention is 90%, adjustable from 80% to 95%. Skip SM-2 and Leitner.
2. Each review is a retrieval attempt. The learner commits, then the answer appears, including after a right swipe.
3. The swipe is right or wrong. The 1 to 5 rating maps to Hard, Good, or Easy. Store the raw rating.
4. Shuffle across decks. Interleaving helps most when cards are look-alike categories.
5. Retention prompts fire on confident mistakes, repeat failures, and shaky correct answers.
6. The editor nudges one fact per card and supports cloze. Card quality limits everything downstream.

## Techniques

| Technique                         | Evidence                | Learner effort     | Fit                                           | Build                   |
| --------------------------------- | ----------------------- | ------------------ | --------------------------------------------- | ----------------------- |
| Spaced repetition                 | Strong                  | Low once automated | The scheduler                                 | Must-have               |
| Retrieval practice                | Strong                  | Low to medium      | Every review is a test                        | Must-have               |
| Feedback after each attempt       | Strong                  | Low                | Show the answer every time                    | Must-have               |
| Keep retrieving after success     | Strong                  | Low                | Do not retire a card after one correct answer | Must-have               |
| Cued or typed recall              | Moderate to strong      | Medium             | Optional typed mode                           | Next                    |
| Interleaving                      | Moderate                | Low                | Shuffle across decks                          | Must-have for shuffle   |
| Generation effect                 | Moderate to strong      | Medium             | Guess before reveal, cloze                    | Must-have for the guess |
| Confidence ratings                | Moderate                | Low                | Scheduler input and later calibration         | Must-have               |
| Self-explanation                  | Moderate                | High               | Selective prompts                             | Next                    |
| Elaborative interrogation         | Moderate                | High               | Selective prompts                             | Next                    |
| Dual coding                       | Moderate                | Low to medium      | Optional image beside the text                | Next                    |
| Pretesting                        | Moderate                | Low                | Guess on new cards before the answer          | Later                   |
| Mnemonics                         | Limited to moderate     | High               | A field on the card, not a coach              | Later                   |
| Session length caps               | Limited direct evidence | None               | Daily caps and a stopping point               | Must-have               |
| Rereading, highlighting, cramming | Low utility             | Low                | A cram mode can exist and must say what it is | Avoid promoting it      |

Desirable difficulties (Bjork) sit behind most of those rows. Spacing, testing, and interleaving feel worse in the moment and produce better retention. In Kornell and Bjork (2008), 78% of participants judged massed study as the better method after their own results showed the opposite. A short line after a hard session belongs in the interface.

## Effect sizes

These are rough scale, not a ranking. The studies differ in materials, delays, and design.

| Finding                                 | Size   | Source                                                       |
| --------------------------------------- | ------ | ------------------------------------------------------------ |
| Interleaved math practice, 1-month test | d 0.83 | Rohrer et al., 2020, one classroom trial, 787 students       |
| Method of loci                          | g 0.65 | 13 RCTs, mostly university students                          |
| Self-explanation prompts                | g 0.55 | Bisra et al., 2018, 64 studies                               |
| Testing vs restudy                      | g 0.50 | Rowland, 2014, 159 effects. 0.73 with feedback, 0.39 without |
| Generation vs reading                   | g 0.40 | Bertsch et al., 2007, 86 studies                             |

Rowland (2014) is the practical one for a swipe app: testing with feedback nearly doubled the benefit of testing alone. Skipping the answer after a correct swipe leaves some of that behind.

## Which scheduler

|                   | Leitner boxes                                                             | SM-2                                                              | FSRS                                                                                                     |
| ----------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| How it works      | Right moves a card up a box. Wrong sends it back. Fixed interval per box. | Interval multiplied by a per-card ease. Wrong resets the card.    | Models stability, difficulty, and recall probability. Next review lands when recall drops to the target. |
| Retention control | None                                                                      | A global interval modifier                                        | A setting                                                                                                |
| Evidence          | Spacing-consistent, no benchmark                                          | 1990 formula. Repeated lapses can trap a card in short intervals. | FSRS-6 log loss 0.346 vs 0.616 for Anki's SM-2, about 350 million reviews from 9,999 users               |
| Verdict           | Prototype only                                                            | Not recommended                                                   | Use this                                                                                                 |

Two caveats. The benchmark scores prediction of recall, and SM-2 was never built to output probabilities, so the comparison favors FSRS somewhat. The claim that FSRS needs 20 to 30 percent fewer reviews comes from simulations. The project's author says much of that saving is people moving from a high accidental retention to a 90% target. Do not put a savings number in marketing copy.

Ship ts-fsrs 6.0.1 (MIT) with default parameters. Desired retention defaults to 90%. The slider runs from 80% to 95%. Anki allows 70% to 97% and notes that workload rises steeply above the top of that band. 80 to 85% is the setting for limited time. 93 to 95% is for short, high-stakes material. Per-user optimization waits until the review log exists.

Cepeda et al. (2008) tested 1,354 people. The best gap grew with the test delay and shrank as a share of it:

| Test delay | Best gap tested | Gap as share of delay |
| ---------- | --------------- | --------------------- |
| 7 days     | 1 day           | 14%                   |
| 35 days    | 11 days         | 31%                   |
| 70 days    | 21 days         | 30%                   |
| 350 days   | 21 days         | 6%                    |

FSRS already stretches intervals as a card stabilizes. Those rows are for a later exam-date mode, where the last review should land shortly before the test.

## How other apps do it

| App        | Scheduler                                                                                | Rating                   | Worth borrowing                                                 |
| ---------- | ---------------------------------------------------------------------------------------- | ------------------------ | --------------------------------------------------------------- |
| Anki       | SM-2 variant, FSRS since 23.10                                                           | Again, Hard, Good, Easy  | Desired retention, learning steps, daily limits, leeches, cloze |
| SuperMemo  | SM-17 and later, proprietary                                                             | Grades 0 to 5            | Minimum information per card, cloze                             |
| RemNote    | FSRS v6                                                                                  | Forgot, Hard, Good, Easy | Cards from notes, a visible retention target                    |
| Quizlet    | Learn adapts inside a session. Spaced repetition turns on for sets of 100 or more terms. | Repeat, Hard, Okay, Easy | Mixed question types                                            |
| Brainscape | Confidence-based repetition                                                              | 1 to 5                   | Closest to this design. A 1 returns in minutes, a 5 in weeks.   |
| Duolingo   | Half-life regression                                                                     | Implicit                 | Settles and Meeder, 2016                                        |

None of those products show a calibration view that compares confidence with the next outcome. That view is a later screen, built from the review log.

## Mapping a swipe and a confidence tap

| Swipe | Confidence | Grade sent to FSRS | What else happens                                                        |
| ----- | ---------- | ------------------ | ------------------------------------------------------------------------ |
| Left  | 1 or 2     | Again              | Show the answer. The card returns later in this session.                 |
| Left  | 3 to 5     | Again              | Confident error. A short note, a retest, eligible for an explain prompt. |
| Right | 1 or 2     | Hard               | Correct and shaky. Shorter interval. Eligible for an explain prompt.     |
| Right | 3 or 4     | Good               | Normal scheduling.                                                       |
| Right | 5          | Easy               | Easy only after two earlier successful recalls. Otherwise Good.          |

Store the raw 1 to 5 value. FSRS only has four grades, and the mapping may change.

Butterfield and Metcalfe (2001) found that high-confidence errors get corrected more often once feedback arrives. Show the answer clearly after a confident miss, then retest soon. The rating in the swipe flow happens after the reveal. Koriat and Bjork (2005) found that confidence while the answer is on screen runs higher than real recall. Typed mode asks sure or not sure before the reveal.

Dunlosky and Rawson (2012) found that students who marked incomplete answers as correct stopped too early and remembered less two days later. The learner commits before the reveal. Typed answers are checked against the expected text.

## Prompts

Self-explanation has moderate evidence (g about 0.55, Bisra et al., 2018) and a real time cost. Dunlosky et al. noted thin classroom evidence. Triggers, not a timer:

- A confident miss, a card with 3 or more lapses, or a right swipe rated 1 or 2.
- At most one prompt per 10 cards and about three per session.
- One tap to skip. After three skips in a row, stop prompting in that deck for a while.
- Never on a card's first exposure. A cooldown of several days per card.
- A prompt never gates the next card.
- Repeat failures often mean the card should be split. Offer that before asking for more effort.

## What the log has to store

From the first release: `card_id`, `user_id`, `reviewed_at`, swipe, raw confidence, the grade sent to FSRS, mode, `elapsed_ms`, state before (stability, difficulty, due), and predicted retrievability. This build also stores the after-state so an undo can put the card back.

Karpicke and Roediger (2008): dropping a card from testing after one correct answer cut one-week recall from about 80% to about 35%. Cards stay in rotation. Rawson and Dunlosky (2011): a few correct recalls, then spaced reviews, beat piling on same-day repetitions. New and missed cards return inside the session.

## Limits

Most of this research is lab work with adults and short materials. The Feynman technique as a named method has little direct testing. Its parts are self-explanation and retrieval. Keyword mnemonics help foreign vocabulary mostly on short delays. Session length has little direct evidence. The daily caps follow Anki and aim at adherence. The 90% default is a workload choice, not a proven optimum.
