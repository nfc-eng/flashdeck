import Link from "next/link";

import { NameForm } from "@/features/collections";

export default function NewCollectionPage() {
  return (
    <main className="mx-auto grid max-w-xl gap-4 p-4">
      <Link href="/" data-tap className="flex min-h-12 items-center text-base">
        Close
      </Link>
      <h1 className="font-serif text-3xl">New collection</h1>
      <NameForm />
    </main>
  );
}
