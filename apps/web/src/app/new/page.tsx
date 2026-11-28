import Link from "next/link";

import { NameForm } from "@/features/collections";

export default function NewCollectionPage() {
  return (
    <main className="mx-auto grid max-w-xl gap-4 p-4">
      <Link
        href="/"
        data-tap
        className="inline-flex min-h-12 items-center text-base font-semibold text-accent underline underline-offset-4 decoration-2"
      >
        Close
      </Link>
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        New collection
      </h1>
      <NameForm />
    </main>
  );
}
