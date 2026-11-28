import { NextResponse, type NextRequest } from "next/server";

import { authSecret } from "@/server/config";
import { readSigned, signValue } from "@/server/guard/cookies";

export async function proxy(request: NextRequest) {
  const secret = authSecret();
  const raw = request.cookies.get("fd_device")?.value;
  const verified = await readSigned(raw, secret);
  const deviceId = verified ?? crypto.randomUUID();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-fd-device", deviceId);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (!verified) {
    response.cookies.set("fd_device", await signValue(deviceId, secret), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 400,
      secure: request.nextUrl.protocol === "https:",
    });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon).*)"],
};
