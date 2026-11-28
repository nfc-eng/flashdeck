import type { Metadata } from "next";

import { cardsInDeck, shareByCode, countOpen } from "@flashdeck/db";
import { StudyScreen } from "@/features/study";
import { loadStudy } from "@/server/load-study";
import { database } from "@/server/db";

export async function generateMetadata(props: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await props.params;
  const share = await shareByCode(await database(), code);
  if (!share || share.revoked_at) return { title: "Link unavailable" };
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
  if (!share) return <Missing title="This link does not match a collection." />;
  if (share.revoked_at) return <Missing title="This link was revoked." />;
  await countOpen(await database(), code);
  const search = await props.searchParams;
  const bundle = await loadStudy(share.deck_id, search.face ?? null);
  if (!bundle) return <Missing title="This collection is gone." />;
  return <StudyScreen bundle={bundle} />;
}

function Missing({ title }: { title: string }) {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <h1 className="font-serif text-3xl">{title}</h1>
    </main>
  );
}
