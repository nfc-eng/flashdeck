import type { Metadata } from "next";

import { cardsInDeck, shareByCode, countOpen } from "@flashdeck/db";
import { DeadEnd } from "@/features/collections";
import { StudyScreen } from "@/features/study";
import { loadStudy } from "@/server/load-study";
import { database } from "@/server/db";

export async function generateMetadata(props: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await props.params;
  const share = await shareByCode(await database(), code);
  if (!share || share.revoked_at) return { title: "Flashdeck" };
  const cards = await cardsInDeck(await database(), share.deck_id);
  const description = `${cards.length} cards`;
  return {
    title: share.title,
    description,
    openGraph: { title: share.title, description },
  };
}

export default async function SharePage(props: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ face?: string }>;
}) {
  const { code } = await props.params;
  const share = await shareByCode(await database(), code);
  if (!share) {
    return (
      <DeadEnd
        heading="This link does not match a collection."
        detail="Nothing on this device uses that address."
      />
    );
  }
  if (share.revoked_at) {
    return (
      <DeadEnd
        heading="This link was revoked."
        detail="The owner turned this link off."
      />
    );
  }
  await countOpen(await database(), code);
  const search = await props.searchParams;
  const bundle = await loadStudy(share.deck_id, search.face ?? null);
  if (!bundle) {
    return (
      <DeadEnd
        heading="This collection is gone."
        detail="Those cards are no longer available."
      />
    );
  }
  return <StudyScreen bundle={bundle} />;
}
