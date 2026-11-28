import { cookies, headers } from "next/headers";

import { authSecret } from "./config";
import { readSigned } from "./guard/cookies";

export type Identity = {
  userId: string | null;
  deviceId: string;
  email: string | null;
  rejected: boolean;
};

export async function owner(): Promise<Identity> {
  const jar = await cookies();
  const headerStore = await headers();
  const deviceCookie = jar.get("fd_device")?.value;
  const userCookie = jar.get("fd_user")?.value;
  const emailCookie = jar.get("fd_email")?.value;
  const proxyDevice = headerStore.get("x-fd-device");
  return identityFrom({
    secret: authSecret(),
    ...(deviceCookie ? { deviceCookie } : {}),
    ...(userCookie ? { userCookie } : {}),
    ...(emailCookie ? { emailCookie } : {}),
    ...(proxyDevice ? { proxyDevice } : {}),
  });
}

export async function identityFrom(input: {
  deviceCookie?: string;
  userCookie?: string;
  emailCookie?: string;
  proxyDevice?: string | null;
  secret: string;
}): Promise<Identity> {
  const device = await readSigned(input.deviceCookie, input.secret);
  const user = await readSigned(input.userCookie, input.secret);
  const email = await readSigned(input.emailCookie, input.secret);
  if (
    badCookie(input.deviceCookie, device, input.proxyDevice) ||
    badUser(input.userCookie, user)
  ) {
    return { userId: null, deviceId: "", email: null, rejected: true };
  }
  return {
    userId: user,
    deviceId: input.proxyDevice || device || "local-device",
    email,
    rejected: false,
  };
}

export function ownerKey(who: { userId: string | null; deviceId: string }): string {
  return who.userId ? `user:${who.userId}` : `device:${who.deviceId}`;
}

function badCookie(
  raw: string | undefined,
  verified: string | null,
  proxyDevice: string | null | undefined,
): boolean {
  return Boolean(raw) && !verified && !proxyDevice;
}

function badUser(raw: string | undefined, verified: string | null): boolean {
  return Boolean(raw) && !verified;
}
