import Link from "next/link";

const home =
  "inline-flex min-h-14 items-center bg-ink px-4 text-start text-base font-semibold text-card";

export function DeadEnd({ heading, detail }: { heading: string; detail: string }) {
  return (
    <main
      className="mx-auto grid min-h-dvh w-full max-w-xl content-start gap-4 p-4"
      data-testid="dead-end"
    >
      <div className="grid gap-4">
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          {heading}
        </h1>
        <p className="text-base">{detail}</p>
        <Link href="/" data-tap className={home}>
          Go to Flashdeck
        </Link>
      </div>
    </main>
  );
}
