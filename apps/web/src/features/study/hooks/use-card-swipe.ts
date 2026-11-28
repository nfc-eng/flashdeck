"use client";

import { useRef, useState, type PointerEvent } from "react";

import { motionTokens } from "../lib/tokens";
import type { SwipeSide } from "../lib/present/screen";

type Start = { x: number; t: number; width: number; pulsed: boolean };

type Drag = {
  enabled: boolean;
  start: { current: Start };
  motion: { threshold: number; flick: number };
  onCommit: (direction: SwipeSide) => void;
  onThreshold: () => void;
  setOffset: (value: number) => void;
  setDragging: (value: boolean) => void;
};

export function useCardSwipe(
  enabled: boolean,
  onCommit: (direction: SwipeSide) => void,
  onThreshold: () => void,
) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<Start>({ x: 0, t: 0, width: 1, pulsed: false });
  const motion = motionTokens();
  const drag: Drag = {
    enabled,
    start,
    motion,
    onCommit,
    onThreshold,
    setOffset,
    setDragging,
  };
  const rotation = Math.max(-motion.tilt, Math.min(motion.tilt, offset / 20));
  return {
    offset,
    rotation,
    dragging,
    down: (event: PointerEvent<HTMLElement>) => begin(event, drag),
    move: (event: PointerEvent<HTMLElement>) => follow(event, drag),
    up: (event: PointerEvent<HTMLElement>) => release(event, drag),
  };
}

function begin(event: PointerEvent<HTMLElement>, drag: Drag) {
  if (!drag.enabled) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  drag.start.current = {
    x: event.clientX,
    t: event.timeStamp,
    width: event.currentTarget.clientWidth || 1,
    pulsed: false,
  };
  drag.setDragging(true);
  drag.setOffset(0);
}

function follow(event: PointerEvent<HTMLElement>, drag: Drag) {
  if (!drag.enabled || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
  const next = event.clientX - drag.start.current.x;
  drag.setOffset(next);
  const past = Math.abs(next) > drag.start.current.width * drag.motion.threshold;
  if (!past || drag.start.current.pulsed) return;
  drag.start.current.pulsed = true;
  drag.onThreshold();
}

function release(event: PointerEvent<HTMLElement>, drag: Drag) {
  if (!drag.enabled) return;
  const dx = event.clientX - drag.start.current.x;
  const dt = Math.max(1, event.timeStamp - drag.start.current.t);
  const flicked = Math.abs(dx) / dt > drag.motion.flick;
  const far = Math.abs(dx) > drag.start.current.width * drag.motion.threshold;
  drag.setDragging(false);
  if ((flicked || far) && dx !== 0) drag.onCommit(dx > 0 ? "right" : "left");
  requestAnimationFrame(() => drag.setOffset(0));
}
