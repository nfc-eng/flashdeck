import {
  createRetryScheduler,
  flushQueue,
  keepaliveInit,
  memoryQueue,
  openReviewQueue,
  postResult,
  readStash,
  rememberAcked,
  stashPayload,
  type PostResult,
  type ReviewPayload,
} from "../lib/offline";

const browser = openReviewQueue();
const armRetry = createRetryScheduler((delayMs, run) => {
  setTimeout(run, delayMs);
});

export async function remember(payload: ReviewPayload): Promise<void> {
  saveStash(stashPayload(readStash(browserStorage()), payload));
  if (
    payload.swipe === "right" &&
    !payload.revertsClientEventId &&
    typeof sessionStorage !== "undefined"
  ) {
    rememberAcked(sessionStorage, [payload.cardId]);
  }
  await browser.put(payload);
  await flushBrowserQueue();
}

export async function flushBrowserQueue(): Promise<string[]> {
  const pending = mergePending(readStash(browserStorage()), await browser.pending());
  const queue = memoryQueue();
  for (const row of pending) await queue.put(row);
  const result = await flushQueue(queue, send);
  const left = new Set((await queue.pending()).map((row) => row.clientEventId));
  const acked = await dropAcked(pending, left);
  if (typeof sessionStorage !== "undefined") rememberAcked(sessionStorage, acked);
  if (result.retry) {
    armRetry(() => {
      void flushBrowserQueue();
    });
  }
  return acked;
}

async function send(body: string): Promise<PostResult> {
  try {
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    });
    return postResult(response.status);
  } catch {
    return "hold";
  }
}

function browserStorage():
  | { getItem(key: string): string | null; setItem(key: string, value: string): void }
  | undefined {
  if (typeof localStorage === "undefined") return undefined;
  return localStorage;
}

function saveStash(rows: ReviewPayload[]): void {
  browserStorage()?.setItem("flashdeck-reviews", JSON.stringify(rows));
}

function mergePending(
  stashed: ReviewPayload[],
  stored: ReviewPayload[],
): ReviewPayload[] {
  const map = new Map<string, ReviewPayload>();
  for (const row of [...stashed, ...stored]) map.set(row.clientEventId, row);
  return [...map.values()];
}

async function dropAcked(
  pending: ReviewPayload[],
  left: Set<string>,
): Promise<string[]> {
  const acked: string[] = [];
  for (const row of pending) {
    if (left.has(row.clientEventId)) continue;
    await browser.drop(row.clientEventId);
    saveStash(
      readStash(browserStorage()).filter(
        (item) => item.clientEventId !== row.clientEventId,
      ),
    );
    if (!row.revertsClientEventId && row.swipe === "right") acked.push(row.cardId);
  }
  return acked;
}

export function sendStashKeepalive(
  fetchImpl: typeof fetch = fetch,
  rows: ReviewPayload[] = readStash(browserStorage()),
): void {
  for (const row of rows) {
    void fetchImpl("/api/reviews", keepaliveInit(JSON.stringify(row))).catch(
      () => null,
    );
  }
}
