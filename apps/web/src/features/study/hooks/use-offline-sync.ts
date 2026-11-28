"use client";

import { useEffect, useSyncExternalStore } from "react";

import { flushBrowserQueue, hiddenCardIds } from "../lib/offline";

const NONE: string[] = [];
const pinned = new Map<string, string[]>();

export function useHiddenCardIds(deckId: string): string[] {
  return useSyncExternalStore(noopSubscribe, () => clientIds(deckId), serverIds);
}

export function useOfflineSync(): void {
  useEffect(() => {
    const flush = () => {
      void flushBrowserQueue();
    };
    window.addEventListener("online", flush);
    window.addEventListener("pagehide", sendKeepalive);
    flush();
    return () => {
      window.removeEventListener("online", flush);
      window.removeEventListener("pagehide", sendKeepalive);
    };
  }, []);
}

function sendKeepalive(): void {
  const raw = localStorage.getItem("flashdeck-reviews");
  if (!raw) return;
  const rows = JSON.parse(raw) as unknown[];
  if (!Array.isArray(rows)) return;
  for (const row of rows) {
    void fetch("/api/reviews", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(row),
      keepalive: true,
    }).catch(() => null);
  }
}

function noopSubscribe(): () => void {
  return empty;
}

function empty(): void {
  /* The loaded queue stays put while this page's own rating is on screen. */
}

function clientIds(deckId: string): string[] {
  const found = pinned.get(deckId);
  if (found) return found;
  const ids = hiddenCardIds();
  pinned.set(deckId, ids);
  return ids;
}

function serverIds(): string[] {
  return NONE;
}
