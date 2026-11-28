import Link from "next/link";

import { EditorScreen } from "@/features/editor";

export default function NewDeckPage() {
  return (
    <main className="mx-auto grid max-w-xl gap-6 p-4">
      <Link href="/" className="inline-flex min-h-12 items-center text-base">
        Close
      </Link>
      <h1 className="font-display text-2xl font-semibold tracking-tight">New deck</h1>
      <EditorScreen />
    </main>
  );
}
