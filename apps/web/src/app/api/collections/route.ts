import { postCollection } from "@/server/collections/http";
import { database } from "@/server/db";
import { owner } from "@/server/owner";

export async function POST(request: Request) {
  return postCollection(request, await owner(), await database());
}
