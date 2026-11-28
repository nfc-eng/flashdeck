import { notFound } from "next/navigation";

import { AddCardForm } from "@/features/collections";
import { loadCollection } from "@/server/collections/load";

export default async function AddCardPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const view = await loadCollection(id);
  if (!view) notFound();
  return (
    <main className="mx-auto grid max-w-xl gap-4 p-4 pb-28">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Add a card</h1>
      <p className="text-base text-muted">{view.title}</p>
      <AddCardForm collectionId={view.id} />
    </main>
  );
}
