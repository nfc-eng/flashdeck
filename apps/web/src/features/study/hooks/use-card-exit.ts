"use client";

import { useRef, useState } from "react";

import type { SwipeSide } from "../lib/present/screen";

export function useCardExit() {
  const [exit, setExit] = useState<SwipeSide | null>(null);
  const busy = useRef(false);
  return {
    exit,
    play(side: SwipeSide, go: () => void) {
      if (busy.current) return;
      busy.current = true;
      setExit(side);
      window.setTimeout(() => {
        go();
        setExit(null);
        busy.current = false;
      }, exitMs());
    },
  };
}

function exitMs(): number {
  if (typeof window === "undefined") return 0;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const name = reduced ? "--duration-fade" : "--duration-base";
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name);
  const value = Number(raw.trim().replace("ms", ""));
  return Number.isFinite(value) && value > 0 ? value : 0;
}
