import { saveDeck } from "@/server/save-deck";
import { owner } from "@/server/owner";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    title?: string;
    cards?: { term: string; definition: string }[];
  };
  const cards = (body.cards ?? []).filter(
    (card) => card.term.trim() && card.definition.trim(),
  );
  if (cards.length === 0)
    return Response.json({ error: "Add at least one card." }, { status: 400 });
  const who = await owner();
  const saved = await saveDeck({
    title: body.title?.trim() || "Untitled deck",
    deviceId: who.deviceId,
    userId: who.userId,
    cards,
  });
  return Response.json(saved);
}
