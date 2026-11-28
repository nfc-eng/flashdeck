import { NameForm } from "@/features/collections";

export default function NewCollectionPage() {
  return (
    <main className="mx-auto grid max-w-xl gap-4 p-4">
      <h1 className="font-serif text-3xl">New collection</h1>
      <NameForm />
    </main>
  );
}
