import { seedGotchas } from "@/server/seed-gotchas";
import { owner } from "@/server/owner";

export async function POST() {
  const who = await owner();
  const seeded = await seedGotchas(who.deviceId);
  return Response.json(seeded);
}
