export default function Loading() {
  return (
    <main className="mx-auto grid max-w-xl p-4" aria-busy="true">
      <p className="border-b-4 border-ink py-4 font-display text-lg font-bold tracking-tight">
        Flashdeck
      </p>
      <p className="sr-only">Loading your decks</p>
      <div className="my-4 h-16 bg-sunken" />
      <div className="grid gap-3">
        <div className="h-16 bg-sunken" />
        <div className="h-16 bg-sunken" />
        <div className="h-16 bg-sunken" />
      </div>
    </main>
  );
}
