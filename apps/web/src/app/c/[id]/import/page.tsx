import Link from "next/link";
import { notFound } from "next/navigation";

import { ImportForm } from "@/features/collections";
import { loadCollection } from "@/server/collections/load";

export default async function ImportPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const view = await loadCollection(id);
  if (!view) notFound();
  return (
    <main className="mx-auto grid max-w-xl gap-4 p-4 pb-28">
      <Link
        href={`/c/${view.id}`}
        data-tap
        className="flex min-h-12 items-center text-base"
      >
        Back to collection
      </Link>
      <h1 className="font-serif text-3xl">Import</h1>
      <p className="text-base text-muted">{view.title}</p>
      <ImportForm collectionId={view.id} />
    </main>
  );
}
