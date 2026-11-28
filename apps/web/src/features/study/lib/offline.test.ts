import { describe, expect, it } from "vitest";

import {
  createRetryScheduler,
  flushAndRetry,
  flushQueue,
  memoryQueue,
  postResult,
  type ReviewPayload,
} from "./offline";

const payload: ReviewPayload = {
  clientEventId: "offline-1",
  cardId: "card-1",
  deckId: "deck-1",
  swipe: "right",
  confidence: 4,
  mode: "swipe",
  elapsedMs: 0,
  variantId: null,
  variantKind: null,
  confidencePhase: "post",
  autoGraded: false,
  holdout: false,
  grade: 3,
  revertsClientEventId: null,
};

function ignoreRetry(): void {
  /* The scheduler only needs a callback it can ignore. */
}

describe("offline review queue", () => {
  it("queues a review offline and syncs it once", async () => {
    const queue = memoryQueue();
    await queue.put(payload);
    let online = false;
    const sent: string[] = [];
    const post = async (body: string) => {
      if (!online) return "hold" as const;
      sent.push(body);
      return "sent" as const;
    };
    expect(await flushQueue(queue, post)).toEqual({ sent: 0, retry: false });
    expect(await queue.pending()).toHaveLength(1);
    online = true;
    expect(await flushQueue(queue, post)).toEqual({ sent: 1, retry: false });
    expect(await queue.pending()).toHaveLength(0);
    expect(await flushQueue(queue, post)).toEqual({ sent: 0, retry: false });
    expect(sent).toHaveLength(1);
  });

  it("given the server answers 429, when the queue flushes, then the rating stays queued and one retry is armed", async () => {
    const queue = memoryQueue();
    await queue.put(payload);
    const delays: number[] = [];
    await flushAndRetry(
      queue,
      async () => "retry",
      (delayMs) => {
        delays.push(delayMs);
      },
    );
    expect(delays).toEqual([1000]);
    expect(await queue.pending()).toHaveLength(1);
    expect(postResult(429)).toBe("retry");
  });

  it("given a rating held after a 429, when a later flush is accepted, then the rating is sent once", async () => {
    const queue = memoryQueue();
    await queue.put(payload);
    const sent: string[] = [];
    let open = false;
    const post = async (body: string) => {
      if (!open) return "retry" as const;
      sent.push(body);
      return "sent" as const;
    };
    await flushAndRetry(queue, post, () => {
      /* The retry itself is asserted by the next flush. */
    });
    open = true;
    expect(await flushQueue(queue, post)).toEqual({ sent: 1, retry: false });
    expect(await queue.pending()).toHaveLength(0);
    expect(sent).toHaveLength(1);
  });

  it("given a retry is already armed, when another 429 asks to wait, then no second retry is armed", () => {
    const waits: number[] = [];
    const schedule = createRetryScheduler((delayMs) => {
      waits.push(delayMs);
    });
    schedule(ignoreRetry);
    schedule(ignoreRetry);
    expect(waits).toEqual([1000]);
  });
});
