import { decksWithDue } from "@/server/due-count";
import { database } from "@/server/db";
import { owner, ownerKey } from "@/server/owner";

import { HomeView } from "./home-view";

export default async function HomePage() {
  const who = await owner();
  const decks = await decksWithDue(await database(), who, ownerKey(who), Date.now());
  return <HomeView decks={decks} />;
}
