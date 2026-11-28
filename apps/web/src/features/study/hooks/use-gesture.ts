"use client";

import { androidPulse } from "../lib/haptics";
import type { SwipeSide } from "../lib/present/screen";
import { useCardSwipe } from "./use-card-swipe";
import { useOfflineSync } from "./use-offline-sync";
import { useOnline } from "./use-online";

export function useGesture(enabled: boolean, onCommit: (direction: SwipeSide) => void) {
  useOfflineSync();
  const online = useOnline();
  const swipe = useCardSwipe(enabled, onCommit, androidPulse);
  return { online, swipe };
}
