export function androidPulse(): void {
  if (typeof navigator === "undefined") return;
  if (!/Android/u.test(navigator.userAgent)) return;
  if (typeof navigator.vibrate !== "function") return;
  navigator.vibrate(10);
}
