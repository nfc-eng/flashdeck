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
const ACK_KEY = "flashdeck-acked";

type StashStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export function readStash(storage: StashStore | undefined): ReviewPayload[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(STASH_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ReviewPayload[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function stashPayload(
  rows: ReviewPayload[],
  payload: ReviewPayload,
): ReviewPayload[] {
  if (rows.some((row) => row.clientEventId === payload.clientEventId)) return rows;
  return [...rows, payload];
}

export function readAcked(storage: StashStore | undefined): string[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(ACK_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function rememberAcked(
  storage: StashStore | undefined,
  cardIds: string[],
): void {
  if (!storage || cardIds.length === 0) return;
  const next = [...new Set([...readAcked(storage), ...cardIds])];
  storage.setItem(ACK_KEY, JSON.stringify(next));
}

export function withoutAcked<T extends { id: string }>(
  cards: T[],
  cardIds: string[],
): T[] {
  if (cardIds.length === 0) return cards;
  const drop = new Set(cardIds);
  return cards.filter((card) => !drop.has(card.id));
}

export function keepaliveInit(body: string): RequestInit {
  return {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    keepalive: true,
  };
}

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

export function openReviewQueue(): ReviewQueue {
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
