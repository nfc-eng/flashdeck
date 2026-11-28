export type ReviewPayload = {
  clientEventId: string;
  cardId: string;
  deckId: string;
  swipe: "left" | "right";
  confidence: number;
  mode: string;
  elapsedMs: number;
  variantId: string | null;
  variantKind: string | null;
  confidencePhase: string;
  autoGraded: boolean;
  holdout: boolean;
  grade: number;
  revertsClientEventId: string | null;
};

export type ReviewQueue = {
  put(payload: ReviewPayload): Promise<void>;
  pending(): Promise<ReviewPayload[]>;
  drop(clientEventId: string): Promise<void>;
};

export function memoryQueue(): ReviewQueue {
  const rows: ReviewPayload[] = [];
  return {
    async put(payload) {
      rows.push(payload);
    },
    async pending() {
      return [...rows];
    },
    async drop(clientEventId) {
      const index = rows.findIndex((row) => row.clientEventId === clientEventId);
      if (index >= 0) rows.splice(index, 1);
    },
  };
}

export type PostResult = "sent" | "retry" | "hold";

const REVIEW_RETRY_MS = 1000;

/** 429 retries later. Any other failure stays queued until the browser is online. */
export function postResult(status: number): PostResult {
  if (status === 429) return "retry";
  if (status >= 200 && status < 300) return "sent";
  return "hold";
}

export async function flushQueue(
  queue: ReviewQueue,
  post: (body: string) => Promise<PostResult>,
): Promise<{ sent: number; retry: boolean }> {
  const rows = await queue.pending();
  let sent = 0;
  for (const row of rows) {
    const result = await post(JSON.stringify(row));
    if (result !== "sent") return { sent, retry: result === "retry" };
    await queue.drop(row.clientEventId);
    sent += 1;
  }
  return { sent, retry: false };
}

/** Keep a refused rating and ask the caller to flush again after the delay. */
export async function flushAndRetry(
  queue: ReviewQueue,
  post: (body: string) => Promise<PostResult>,
  schedule: (delayMs: number) => void,
): Promise<void> {
  const result = await flushQueue(queue, post);
  if (result.retry) schedule(REVIEW_RETRY_MS);
}

/** Arm one retry. A second 429 while that retry is waiting does not add another. */
export function createRetryScheduler(
  wait: (delayMs: number, run: () => void) => void,
): (run: () => void) => void {
  let pending = false;
  return (run) => {
    if (pending) return;
    pending = true;
    wait(REVIEW_RETRY_MS, () => {
      pending = false;
      run();
    });
  };
}

const browser = browserQueue();
const armRetry = createRetryScheduler((delayMs, run) => {
  setTimeout(run, delayMs);
});

export async function remember(payload: ReviewPayload): Promise<void> {
  await browser.put(payload);
  await flushBrowserQueue();
}

export async function flushBrowserQueue(): Promise<void> {
  const result = await flushQueue(browser, send);
  if (!result.retry) return;
  armRetry(() => {
    void flushBrowserQueue();
  });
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

function browserQueue(): ReviewQueue {
  if (typeof indexedDB === "undefined") return memoryQueue();
  return {
    async put(payload) {
      await withStore("readwrite", (store) => store.put(payload));
    },
    pending: () =>
      withStore("readonly", (store) => store.getAll() as IDBRequest<ReviewPayload[]>),
    async drop(clientEventId) {
      await withStore("readwrite", (store) => store.delete(clientEventId));
    },
  };
}

function withStore<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction("reviews", mode);
        const request = run(tx.objectStore("reviews"));
        request.addEventListener("success", () => resolve(request.result));
        request.addEventListener("error", () => reject(request.error));
      }),
  );
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("flashdeck", 1);
    request.addEventListener("upgradeneeded", () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("reviews")) {
        db.createObjectStore("reviews", { keyPath: "clientEventId" });
      }
    });
    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error));
  });
}
