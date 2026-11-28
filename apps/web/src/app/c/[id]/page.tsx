import { CollectionScreen, DeadEnd } from "@/features/collections";
import { loadCollection } from "@/server/collections/load";

export default async function CollectionPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const view = await loadCollection(id);
  if (!view) {
    return (
      <DeadEnd
        heading="This collection is not here."
        detail="Nothing on this device uses that address."
      />
    );
  }
  return <CollectionScreen view={view} />;
}
