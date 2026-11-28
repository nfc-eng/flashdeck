/** Hosted mode signs the device cookie, so a missing secret must stop the process. */
export function assertHostedAuth(): void {
  if (flashdeckMode() !== "hosted") return;
  if (process.env.AUTH_SECRET?.trim()) return;
  throw new Error("AUTH_SECRET is required when FLASHDECK_MODE=hosted.");
}

export function authSecret(): string {
  assertHostedAuth();
  return process.env.AUTH_SECRET || "dev-only-secret";
}

export function flashdeckMode(): "selfhost" | "hosted" {
  return process.env.FLASHDECK_MODE === "hosted" ? "hosted" : "selfhost";
}

export function appOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return stripSlash(configured);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (!vercel) return "http://localhost:3000";
  const host = vercel.replace(/^https?:\/\//u, "");
  return `https://${stripSlash(host)}`;
}

export function shareUrl(code: string): string {
  return `${appOrigin()}/d/${code}`;
}

export function isAdmin(input: {
  email: string | null;
  token: string | null;
}): boolean {
  if (emailAllowed(input.email)) return true;
  return tokenMatches(input.token, process.env.ADMIN_TOKEN ?? "");
}

function stripSlash(value: string): string {
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

function emailAllowed(email: string | null): boolean {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item.length > 0);
  return list.includes(email.toLowerCase());
}

function tokenMatches(token: string | null, expected: string): boolean {
  if (!token || !expected || token.length !== expected.length) return false;
  let mismatch = 0;
  for (let index = 0; index < token.length; index += 1) {
    mismatch |= (token.codePointAt(index) ?? 0) ^ (expected.codePointAt(index) ?? 0);
  }
  return mismatch === 0;
}
