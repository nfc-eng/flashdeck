import { InputError, parseDeck } from "./guard/input";
import { readJson } from "./guard/json";
import { allow, clientIp } from "./guard/limit";
import type { Identity } from "./owner";
import { saveDeck } from "./save-deck";

export async function createDeck(request: Request, who: Identity): Promise<Response> {
  if (who.rejected) return json({ error: "Sign-in cookie was rejected." }, 401);
  if (!allow(`deck:${clientIp(request)}:${who.deviceId}`, Date.now(), 30)) {
    return json({ error: "Too many requests." }, 429);
  }
  try {
    const body = parseDeck(await readJson(request));
    const saved = await saveDeck({
      title: body.title || "Untitled deck",
      deviceId: who.deviceId,
      userId: who.userId,
      cards: body.cards,
    });
    return json(saved, 200);
  } catch (error) {
    if (error instanceof InputError) return json({ error: error.message }, 400);
    throw error;
  }
}

function json(body: unknown, status: number): Response {
  return Response.json(body, { status });
}
