import { database } from "@/server/db";

export async function GET() {
  await database();
  return Response.json({ ok: true });
}
