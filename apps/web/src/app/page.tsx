import { cardStatesForDeck, cardsInDeck, listCollections } from "@flashdeck/db";

import { HomeScreen, type HomeCollection } from "@/features/collections";
import { database } from "@/server/db";
import { countQueue } from "@/server/load-study";
import { owner, ownerKey } from "@/server/owner";

export default async function HomePage() {
  const who = await owner();
  const db = await database();
  const now = Date.now();
  const key = ownerKey(who);
  const collections = await listCollections(db, who, key, now);
  const rows: HomeCollection[] = [];
  for (const collection of collections) {
    const cards = await cardsInDeck(db, collection.id);
    const states = await cardStatesForDeck(db, key, collection.id);
    rows.push({ ...collection, queued: countQueue(cards, states, now).queued });
  }
  return <HomeScreen collections={rows} />;
}
