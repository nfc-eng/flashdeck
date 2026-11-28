"use client";

import { useSyncExternalStore } from "react";

import type { Model } from "../lib/machine";

export type SessionStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

type Saved = { reviewed: number; queueIds: string[] };

/** Reviewed count when this queue is the one saved for the collection. */
export function readReviewed(
  store: SessionStore | undefined,
  deckId: string,
  queueIds: string[],
): number {
  const saved = readSaved(store, deckId);
  if (!saved || !sameIds(saved.queueIds, queueIds)) return 0;
  return saved.reviewed;
}

/** Remember the place in this collection for a later reload. */
export function writeProgress(
  store: SessionStore | undefined,
  deckId: string,
  reviewed: number,
  queueIds: string[],
): void {
  store?.setItem(storageKey(deckId), JSON.stringify({ reviewed, queueIds }));
}

/** Catch a reloaded model up to the place saved for this queue. */
export function placeModel(
  model: Model,
  deckId: string,
  store: SessionStore | undefined = browserSession(),
): Model {
  const stored = readReviewed(
    store,
    deckId,
    model.queue.map((card) => card.id),
  );
  if (stored <= model.reviewed) return model;
  return { ...model, reviewed: stored };
}

/** Reviewed count for this queue, 0 during server render. */
export function useStoredReviewed(deckId: string, queueIds: string[]): number {
  return useSyncExternalStore(
    subscribe,
    () => readReviewed(browserSession(), deckId, queueIds),
    () => 0,
  );
}

/** Write the model's place. Call this from the update that moved the queue. */
export function rememberPlace(deckId: string, model: Model): Model {
  writeProgress(
    browserSession(),
    deckId,
    model.reviewed,
    model.queue.map((card) => card.id),
  );
  return model;
}

function readSaved(store: SessionStore | undefined, deckId: string): Saved | null {
  if (!store) return null;
  try {
    const parsed = JSON.parse(store.getItem(storageKey(deckId)) ?? "") as Saved;
    if (!Array.isArray(parsed.queueIds) || !Number.isInteger(parsed.reviewed))
      return null;
    if (parsed.reviewed < 0) return null;
    if (!parsed.queueIds.every((id) => typeof id === "string")) return null;
    return parsed;
  } catch {
    return null;
  }
}

function sameIds(left: string[], right: string[]): boolean {
  if (left.length !== right.length) return false;
  return left.every((id, index) => id === right[index]);
}

function storageKey(deckId: string): string {
  return `flashdeck-session:${deckId}`;
}

function browserSession(): SessionStore | undefined {
  if (typeof sessionStorage === "undefined") return undefined;
  return sessionStorage;
}

function subscribe(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}
