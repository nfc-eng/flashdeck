import { listCollections } from "@flashdeck/db";

import { HomeScreen } from "@/features/collections";
import { database } from "@/server/db";
import { owner, ownerKey } from "@/server/owner";

export default async function HomePage() {
  const who = await owner();
  const collections = await listCollections(
    await database(),
    who,
    ownerKey(who),
    Date.now(),
  );
  return <HomeScreen collections={collections} />;
}
