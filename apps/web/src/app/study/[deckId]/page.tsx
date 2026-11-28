import { notFound } from "next/navigation";

import { StudyScreen } from "@/features/study";
import { loadStudy } from "@/server/load-study";

export default async function StudyPage(props: {
  params: Promise<{ deckId: string }>;
  searchParams: Promise<{ face?: string }>;
}) {
  const { deckId } = await props.params;
  const search = await props.searchParams;
  const bundle = await loadStudy(deckId, search.face ?? null);
  if (!bundle) notFound();
  return <StudyScreen bundle={bundle} />;
}
