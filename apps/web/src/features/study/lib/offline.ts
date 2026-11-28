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
const STASH_KEY = "flashdeck-reviews";
const HIDDEN_KEY = "flashdeck-hidden";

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
const listeners = new Set<() => void>();

export function onStashChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function remember(payload: ReviewPayload): Promise<void> {
  appendStash(payload);
  if (payload.revertsClientEventId) showCard(payload.cardId);
  else if (payload.swipe === "right") hideCards([payload.cardId]);
  await browser.put(payload);
  await flushBrowserQueue();
}

export async function flushBrowserQueue(): Promise<void> {
  const pending = reviews();
  for (const row of pending) await browser.put(row);
  const result = await flushQueue(browser, send);
  const left = new Set((await browser.pending()).map((row) => row.clientEventId));
  for (const row of pending)
    if (!left.has(row.clientEventId)) dropStashed(row.clientEventId);
  if (result.retry) armRetry(() => void flushBrowserQueue());
}

export function appendStash(payload: ReviewPayload): void {
  const current = reviews();
  if (!current.some((row) => row.clientEventId === payload.clientEventId))
    writeList(STASH_KEY, [...current, payload]);
}

export function dropStashed(clientEventId: string): void {
  const next = reviews().filter((row) => row.clientEventId !== clientEventId);
  if (next.length !== reviews().length) writeList(STASH_KEY, next);
}

/** A right swipe stays hidden after ack, because the loaded page can still list that card. */
export function hideCards(cardIds: string[]): void {
  writeList(HIDDEN_KEY, [...new Set([...strings(HIDDEN_KEY), ...cardIds])]);
}

export function showCard(cardId: string): void {
  const hidden = strings(HIDDEN_KEY).filter((id) => id !== cardId);
  writeList(HIDDEN_KEY, hidden);
}

export function hiddenCardIds(): string[] {
  return [...new Set([...reviews().map((row) => row.cardId), ...strings(HIDDEN_KEY)])];
}

export function stashSnapshot(): string {
  if (typeof localStorage === "undefined") return "";
  return `${localStorage.getItem(STASH_KEY) ?? ""}\n${localStorage.getItem(HIDDEN_KEY) ?? ""}`;
}

function reviews(): ReviewPayload[] {
  return readList(STASH_KEY) as ReviewPayload[];
}

function strings(key: string): string[] {
  return readList(key).filter((id) => typeof id === "string");
}

function readList(key: string): unknown[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(key) ?? "[]") as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeList(key: string, rows: unknown[]): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(key, JSON.stringify(rows));
  for (const listener of listeners) listener();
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
