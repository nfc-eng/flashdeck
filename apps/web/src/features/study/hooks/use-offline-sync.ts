"use client";

import { useEffect, useSyncExternalStore } from "react";

import {
  flushBrowserQueue,
  hiddenCardIds,
  onStashChange,
  stashSnapshot,
} from "../lib/offline";

const NONE: string[] = [];
let cacheKey = "";
let cacheIds: string[] = NONE;

export function useHiddenCardIds(): string[] {
  return useSyncExternalStore(subscribe, clientIds, serverIds);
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

function subscribe(onChange: () => void): () => void {
  const stop = onStashChange(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    stop();
    window.removeEventListener("storage", onChange);
  };
}

function clientIds(): string[] {
  const key = stashSnapshot();
  if (key === cacheKey) return cacheIds;
  cacheKey = key;
  cacheIds = hiddenCardIds();
  return cacheIds;
}

function serverIds(): string[] {
  return NONE;
}
