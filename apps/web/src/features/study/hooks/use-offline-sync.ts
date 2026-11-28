"use client";

import { useEffect, useState } from "react";

import { readAcked, readStash } from "../lib/offline";
import { flushBrowserQueue, sendStashKeepalive } from "./review-persist";

export function useReviewGate(): { ready: boolean; cardIds: string[] } {
  const [gate, setGate] = useState<{ ready: boolean; cardIds: string[] }>({
    ready: false,
    cardIds: [],
  });
  useEffect(() => {
    const flush = () => {
      void flushBrowserQueue();
    };
    const hide = () => {
      sendStashKeepalive();
    };
    window.addEventListener("online", flush);
    window.addEventListener("pagehide", hide);
    let cancel = false;
    void settleGate((cardIds) => {
      if (!cancel) setGate({ ready: true, cardIds });
    });
    return () => {
      cancel = true;
      window.removeEventListener("online", flush);
      window.removeEventListener("pagehide", hide);
    };
  }, []);
  return gate;
}

async function settleGate(done: (cardIds: string[]) => void): Promise<void> {
  const seen = new Set<string>(storedAcked());
  for (;;) {
    for (const cardId of await flushBrowserQueue()) seen.add(cardId);
    for (const cardId of storedAcked()) seen.add(cardId);
    const waiting =
      typeof localStorage === "undefined" ? 0 : readStash(localStorage).length;
    if (waiting === 0) {
      done([...seen]);
      return;
    }
    await new Promise((resolve) => {
      setTimeout(resolve, 200);
    });
  }
}

function storedAcked(): string[] {
  if (typeof sessionStorage === "undefined") return [];
  return readAcked(sessionStorage);
}
