"use client";

import { useEffect } from "react";

import { flushBrowserQueue } from "../lib/offline";

export function useOfflineSync(): void {
  useEffect(() => {
    const flush = () => {
      void flushBrowserQueue();
    };
    window.addEventListener("online", flush);
    flush();
    return () => window.removeEventListener("online", flush);
  }, []);
}
