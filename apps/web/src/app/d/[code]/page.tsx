import type { Metadata } from "next";
import Link from "next/link";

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
  if (!share || share.revoked_at) return <Missing />;
  await countOpen(await database(), code);
  const search = await props.searchParams;
  const bundle = await loadStudy(share.deck_id, search.face ?? null);
  if (!bundle) return <Missing />;
  return <StudyScreen bundle={bundle} />;
}

function Missing() {
  return (
    <main className="mx-auto grid max-w-xl gap-4 p-4">
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        This link doesn’t work
      </h1>
      <p className="text-pretty text-base">
        The deck may have been removed, or the link is missing a character. Ask whoever
        sent it for a new one.
      </p>
      <Link
        href="/"
        className="inline-flex min-h-14 items-center bg-ink px-4 text-base font-semibold text-card"
      >
        Go to Flashdeck
      </Link>
    </main>
  );
}
