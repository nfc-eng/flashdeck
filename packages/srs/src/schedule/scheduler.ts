import { DefaultScheduler } from "ts-fsrs";

export type Scheduler = Awaited<ReturnType<typeof DefaultScheduler>>;

export type LiveCard = Parameters<Scheduler["review"]>[0]["card"];

const cache = new Map<string, Promise<Scheduler>>();

/** Reuse one scheduler per retention value. Fuzz stays off so a log replays to the same due date. */
export function schedulerFor(retention: number): Promise<Scheduler> {
  const key = retention.toFixed(3);
  const existing = cache.get(key);
  if (existing) return existing;
  const created = DefaultScheduler({
    desiredRetention: retention,
    enableFuzz: false,
  });
  cache.set(key, created);
  return created;
}

/** Clamp the settings slider to the supported 80-95% band. */
export function clampRetention(value: number): number {
  if (value < 0.8) return 0.8;
  if (value > 0.95) return 0.95;
  return Math.round(value * 100) / 100;
}
