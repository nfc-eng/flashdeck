import { database } from "@/server/db";
import { allow, clientIp } from "@/server/guard/limit";
import { owner } from "@/server/owner";
import { seedFor } from "@/server/seed-gotchas";

export async function POST(request: Request) {
  const who = await owner();
  if (who.rejected) {
    return Response.json({ error: "Sign-in cookie was rejected." }, { status: 401 });
  }
  if (!allow(`seed:${clientIp(request)}:${who.deviceId}`, Date.now(), 10)) {
    return Response.json({ error: "Too many requests." }, { status: 429 });
  }
  const seeded = await seedFor(await database(), who);
  return Response.json(seeded);
}
