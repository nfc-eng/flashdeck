import { database } from "@/server/db";
import { owner } from "@/server/owner";
import { reviewResponse } from "@/server/reviews/http";

export async function POST(request: Request) {
  return reviewResponse(request, await owner(), await database());
}
