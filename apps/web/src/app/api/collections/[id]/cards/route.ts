import { postCard } from "@/server/collections/http";
import { database } from "@/server/db";
import { owner } from "@/server/owner";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return postCard(request, await owner(), await database(), id);
}
