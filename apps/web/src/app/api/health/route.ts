import { flashdeckMode } from "@/server/config";
import { database } from "@/server/db";

export async function GET() {
  await database();
  return Response.json({ ok: true, mode: flashdeckMode() });
}
