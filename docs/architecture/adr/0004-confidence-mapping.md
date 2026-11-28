# ADR 0004: How a swipe and a confidence tap become an FSRS grade

Status: accepted

## Context

The study screen collects a left or right swipe and a 1 to 5 confidence. FSRS accepts Again, Hard, Good, and Easy. The raw 1 to 5 value has to survive so the mapping can change without losing history. The table and the evidence are in [memory techniques](../../product/research/memory-techniques.md).

## Decision

| Swipe | Confidence | Grade                                                                              |
| ----- | ---------- | ---------------------------------------------------------------------------------- |
| Left  | any        | Again (1)                                                                          |
| Right | 1 or 2     | Hard (2)                                                                           |
| Right | 3 or 4     | Good (3)                                                                           |
| Right | 5          | Easy (4) only when the card already has two successful recalls. Otherwise Good (3) |

The server computes the grade from the stored success count. The client sends the same inputs and uses `card.priorSuccesses` so the value it displays matches. A successful recall is a right swipe. A left swipe resets the count.

## Consequences

The first two confident right swipes are Good, not Easy. The review log stores both the raw confidence and the grade. Changing the table later does not require a new column.
