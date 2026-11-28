"use client";

import { useEffect } from "react";

import type { Confidence } from "@flashdeck/srs";

import type { SwipeSide } from "../lib/present/screen";

type Keys = {
  phase: string;
  canUndo: boolean;
  onReveal: () => void;
  onSwipe: (swipe: SwipeSide) => void;
  onRate: (confidence: Confidence) => void;
  onUndo: () => void;
};

export function useStudyKeys(keys: Keys) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => handleKey(event, keys);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keys]);
}

function handleKey(event: KeyboardEvent, keys: Keys) {
  if (typing(event.target)) return;
  if (undoKey(event, keys)) return;
  if (revealKey(event, keys)) return;
  if (gradeKey(event, keys)) return;
  rateKey(event, keys);
}

function typing(target: EventTarget | null): boolean {
  return target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement;
}

function undoKey(event: KeyboardEvent, keys: Keys): boolean {
  const undo = event.key === "z" || event.key === "Z" || event.key === "Backspace";
  if (!undo || !keys.canUndo) return false;
  event.preventDefault();
  keys.onUndo();
  return true;
}

function revealKey(event: KeyboardEvent, keys: Keys): boolean {
  const show = event.key === " " || event.key === "Enter";
  if (keys.phase !== "ask" || !show) return false;
  event.preventDefault();
  keys.onReveal();
  return true;
}

function gradeKey(event: KeyboardEvent, keys: Keys): boolean {
  if (keys.phase !== "answer") return false;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return false;
  event.preventDefault();
  keys.onSwipe(event.key === "ArrowLeft" ? "left" : "right");
  return true;
}

function rateKey(event: KeyboardEvent, keys: Keys) {
  if (keys.phase !== "rate") return;
  const confidence = Number(event.key);
  if (confidence < 1 || confidence > 5) return;
  event.preventDefault();
  keys.onRate(confidence as Confidence);
}
