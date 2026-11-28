import type { AppDatabase } from "@flashdeck/db";

import { clientIp, allow } from "../guard/limit";
import {
  InputError,
  parseCardFace,
  parseCollectionTitle,
  parseImportText,
} from "../guard/input";
import { readJson } from "../guard/json";
import type { Identity } from "../owner";
import { addCollectionCard, createCollection, importCollectionCards } from "./mutate";

export function postCollection(
  request: Request,
  who: Identity,
  db: AppDatabase,
): Promise<Response> {
  return runBody(request, who, "collection", async (body) => {
    const title = parseCollectionTitle(body);
    return Response.json(await createCollection(db, who, title.title));
  });
}

export function postCard(
  request: Request,
  who: Identity,
  db: AppDatabase,
  deckId: string,
): Promise<Response> {
  return runBody(request, who, `card:${who.deviceId}`, async (body) => {
    const added = await addCollectionCard(db, who, deckId, parseCardFace(body));
    if (!added) return missing();
    return Response.json(added);
  });
}

export function postImport(
  request: Request,
  who: Identity,
  db: AppDatabase,
  deckId: string,
): Promise<Response> {
  return runBody(request, who, `import:${who.deviceId}`, async (body) => {
    const result = await importCollectionCards(
      db,
      who,
      deckId,
      parseImportText(body).text,
    );
    if (!result) return missing();
    if ("issues" in result) return invalid(result.issues);
    return Response.json(result);
  });
}

async function runBody(
  request: Request,
  who: Identity,
  bucket: string,
  handle: (body: unknown) => Promise<Response>,
): Promise<Response> {
  const blocked = gate(who, request, bucket);
  if (blocked) return blocked;
  try {
    return await handle(await readJson(request));
  } catch (error) {
    if (error instanceof InputError) return json({ error: error.message }, 400);
    throw error;
  }
}

function gate(who: Identity, request: Request, bucket: string): Response | null {
  if (who.rejected) return json({ error: "Sign-in cookie was rejected." }, 401);
  const key = `${bucket}:${clientIp(request)}:${who.deviceId}`;
  if (!allow(key, Date.now(), 30)) return json({ error: "Too many requests." }, 429);
  return null;
}

function invalid(issues: { row: number; message: string }[]): Response {
  return json({ error: "Fix the rows before adding them.", issues }, 400);
}

function missing(): Response {
  return json({ error: "Collection not found." }, 404);
}

function json(body: unknown, status: number): Response {
  return Response.json(body, { status });
}
