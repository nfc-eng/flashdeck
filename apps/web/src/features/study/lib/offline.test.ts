import { describe, expect, it } from "vitest";

import { flushQueue, memoryQueue, type ReviewPayload } from "./offline";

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

describe("offline review queue", () => {
  it("queues a review offline and syncs it once", async () => {
    const queue = memoryQueue();
    await queue.put(payload);
    let online = false;
    const sent: string[] = [];
    const post = async (body: string) => {
      if (!online) return false;
      sent.push(body);
      return true;
    };
    expect(await flushQueue(queue, post)).toBe(0);
    expect(await queue.pending()).toHaveLength(1);
    online = true;
    expect(await flushQueue(queue, post)).toBe(1);
    expect(await queue.pending()).toHaveLength(0);
    expect(await flushQueue(queue, post)).toBe(0);
    expect(sent).toHaveLength(1);
  });
});
