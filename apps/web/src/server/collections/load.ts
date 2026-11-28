import { database } from "../db";
import { owner, ownerKey } from "../owner";
import { readCollection, type CollectionView } from "./read";

/** Load the signed-in owner's collection for a page. */
export async function loadCollection(deckId: string): Promise<CollectionView | null> {
  const who = await owner();
  if (who.rejected) return null;
  return readCollection(await database(), deckId, {
    userId: who.userId,
    deviceId: who.deviceId,
    ownerKey: ownerKey(who),
    now: Date.now(),
  });
}
