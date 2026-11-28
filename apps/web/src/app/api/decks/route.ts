import { createDeck } from "@/server/deck-http";
import { owner } from "@/server/owner";

export async function POST(request: Request) {
  return createDeck(request, await owner());
}
