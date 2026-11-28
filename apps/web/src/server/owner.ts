import { cookies } from "next/headers";

export async function owner(): Promise<{ userId: string | null; deviceId: string }> {
  const jar = await cookies();
  return {
    userId: jar.get("fd_user")?.value ?? null,
    deviceId: jar.get("fd_device")?.value ?? "local-device",
  };
}
