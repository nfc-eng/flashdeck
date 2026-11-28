import Link from "next/link";

const home =
  "inline-flex min-h-12 items-center justify-center bg-ink px-4 text-base text-card";

export function DeadEnd({ heading, detail }: { heading: string; detail: string }) {
  return (
    <main className="grid min-h-dvh place-items-center p-6" data-testid="dead-end">
      <div className="grid max-w-sm gap-4">
        <h1 className="font-serif text-3xl">{heading}</h1>
        <p className="text-base">{detail}</p>
        <Link href="/" data-tap className={home}>
          Go to Flashdeck
        </Link>
      </div>
    </main>
  );
}
