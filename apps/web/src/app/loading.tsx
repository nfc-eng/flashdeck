import Link from "next/link";

export default function Loading() {
  return (
    <main className="mx-auto grid max-w-xl p-4" aria-busy="true">
      <header className="flex items-center justify-between border-b-4 border-ink">
        <p className="py-4 font-display text-lg font-bold tracking-tight">Flashdeck</p>
        <Link
          href="/measure"
          className="inline-flex min-h-12 min-w-12 items-center justify-end text-base font-semibold text-accent underline underline-offset-4 decoration-2"
        >
          Stats
        </Link>
      </header>
      <p className="sr-only">Loading your collections</p>
      <div className="my-4 h-16 bg-sunken" />
      <div className="grid gap-3">
        <div className="h-16 bg-sunken" />
        <div className="h-16 bg-sunken" />
        <div className="h-16 bg-sunken" />
      </div>
    </main>
  );
}
