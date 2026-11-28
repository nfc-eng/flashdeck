"use client";

import Link from "next/link";

export default function HomeError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  void error;
  return (
    <main className="mx-auto grid max-w-xl gap-4 p-4">
      <header className="flex items-center justify-between border-b-4 border-ink">
        <p className="py-4 font-display text-lg font-bold tracking-tight">Flashdeck</p>
        <Link
          href="/measure"
          className="inline-flex min-h-12 min-w-12 items-center justify-end text-base font-semibold text-accent underline underline-offset-4 decoration-2"
        >
          Stats
        </Link>
      </header>
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        We couldn’t load your collections
      </h1>
      <p className="text-pretty text-base">Check your connection, then try again.</p>
      <button
        type="button"
        className="min-h-14 bg-ink px-4 text-start text-base font-semibold text-card"
        onClick={reset}
      >
        Try again
      </button>
    </main>
  );
}
