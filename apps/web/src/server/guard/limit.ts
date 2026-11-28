const hits = new Map<string, number[]>();

export function clearLimits(): void {
  hits.clear();
}

export function allow(
  key: string,
  now: number,
  limit = 120,
  windowMs = 60_000,
): boolean {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || "local";
}
