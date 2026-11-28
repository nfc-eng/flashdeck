"use client";

import Link from "next/link";

export default function StudyError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  void error;
  return (
    <main className="mx-auto grid max-w-xl gap-4 p-4">
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        We couldn’t load these cards
      </h1>
      <p className="text-pretty text-base">Check your connection, then try again.</p>
      <div className="grid gap-3 border-t-4 border-ink pt-4">
        <button
          type="button"
          className="min-h-14 bg-ink px-4 text-start text-base font-semibold text-card"
          onClick={reset}
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-12 items-center text-base font-semibold text-accent underline underline-offset-4 decoration-2"
        >
          Back to decks
        </Link>
      </div>
    </main>
  );
}
