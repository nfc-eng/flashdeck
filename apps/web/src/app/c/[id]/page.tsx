import { notFound } from "next/navigation";

import { CollectionScreen } from "@/features/collections";
import { loadCollection } from "@/server/collections/load";

export default async function CollectionPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const view = await loadCollection(id);
  if (!view) notFound();
  return <CollectionScreen view={view} />;
}
