"use client";

import { useRef, useState, type PointerEvent } from "react";

import { motionTokens } from "../lib/tokens";

export function useCardSwipe(
  enabled: boolean,
  onCommit: (direction: "left" | "right") => void,
  onThreshold: () => void,
) {
  const [offset, setOffset] = useState(0);
  const start = useRef({ x: 0, t: 0, width: 1, pulsed: false });
  const motion = motionTokens();
  const rotation = Math.max(-motion.tilt, Math.min(motion.tilt, offset / 20));

  function down(event: PointerEvent<HTMLElement>) {
    if (!enabled) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = {
      x: event.clientX,
      t: event.timeStamp,
      width: event.currentTarget.clientWidth || 1,
      pulsed: false,
    };
    setOffset(0);
  }

  function move(event: PointerEvent<HTMLElement>) {
    if (!enabled || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const next = event.clientX - start.current.x;
    setOffset(next);
    const past = Math.abs(next) > start.current.width * motion.threshold;
    if (!past || start.current.pulsed) return;
    start.current.pulsed = true;
    onThreshold();
  }

  function up(event: PointerEvent<HTMLElement>) {
    if (!enabled) return;
    const dx = event.clientX - start.current.x;
    const dt = Math.max(1, event.timeStamp - start.current.t);
    const flicked = Math.abs(dx) / dt > motion.flick;
    const far = Math.abs(dx) > start.current.width * motion.threshold;
    if ((flicked || far) && dx !== 0) onCommit(dx > 0 ? "right" : "left");
    setOffset(0);
  }

  return { offset, rotation, down, move, up };
}
