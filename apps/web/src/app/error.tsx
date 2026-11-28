"use client";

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
      <p className="border-b-4 border-ink py-4 font-display text-lg font-bold tracking-tight">
        Flashdeck
      </p>
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        We couldn’t load your decks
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
