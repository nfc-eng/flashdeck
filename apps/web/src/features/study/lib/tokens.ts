const fallback = { tilt: 8, threshold: 0.25, flick: 0.5 };

/** Motion numbers live on :root. These fallbacks match that file for the first paint. */
export function motionTokens(): { tilt: number; threshold: number; flick: number } {
  if (typeof document === "undefined") return fallback;
  const style = getComputedStyle(document.documentElement);
  return {
    tilt: read(style, "--motion-tilt", fallback.tilt),
    threshold: read(style, "--motion-threshold", fallback.threshold),
    flick: read(style, "--motion-flick", fallback.flick),
  };
}

function read(style: CSSStyleDeclaration, name: string, spare: number): number {
  const value = Number(style.getPropertyValue(name));
  return Number.isFinite(value) && value > 0 ? value : spare;
}
