export function breakThreshold(score) {
  return Math.max(0, Math.round((score - 5) * 100) / 100);
}
