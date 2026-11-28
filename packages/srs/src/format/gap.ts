/** Short interval label for a rating button. */
export function formatGap(from: Date, to: Date): string {
  const minutes = Math.round((to.getTime() - from.getTime()) / 60000);
  if (minutes < 90) return `${Math.max(1, minutes)} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 36) return hours === 1 ? "1 hr" : `${hours} hr`;
  const days = Math.round(hours / 24);
  if (days < 14) return days === 1 ? "1 day" : `${days} days`;
  const weeks = Math.max(1, Math.round(days / 7));
  return weeks === 1 ? "1 wk" : `${weeks} wk`;
}
