import Link from "next/link";

export function AppHeader() {
  return (
    <header className="flex items-center justify-between border-b-4 border-ink">
      <h1 className="py-4 font-display text-lg font-bold">Flashdeck</h1>
      <Link
        href="/measure"
        className="inline-flex min-h-12 items-center text-base font-semibold text-accent underline underline-offset-4 decoration-2"
      >
        Stats
      </Link>
    </header>
  );
}
