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

export async function flushQueue(
  queue: ReviewQueue,
  post: (body: string) => Promise<boolean>,
): Promise<number> {
  const rows = await queue.pending();
  let sent = 0;
  for (const row of rows) {
    const ok = await post(JSON.stringify(row));
    if (!ok) return sent;
    await queue.drop(row.clientEventId);
    sent += 1;
  }
  return sent;
}

const browser = browserQueue();

export async function remember(payload: ReviewPayload): Promise<void> {
  await browser.put(payload);
  await flushBrowserQueue();
}

export async function flushBrowserQueue(): Promise<void> {
  await flushQueue(browser, send);
}

async function send(body: string): Promise<boolean> {
  try {
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    });
    return response.ok;
  } catch {
    return false;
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
