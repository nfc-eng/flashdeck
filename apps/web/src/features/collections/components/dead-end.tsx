import Link from "next/link";

import { AppHeader } from "./app-header";

const home =
  "inline-flex min-h-14 items-center bg-ink px-4 text-start text-base font-semibold text-card";

export function DeadEnd({ heading, detail }: { heading: string; detail: string }) {
  return (
    <main
      className="mx-auto grid min-h-dvh w-full max-w-xl content-start gap-6 p-4"
      data-testid="dead-end"
    >
      <AppHeader />
      <div className="grid gap-4">
        <h2 className="track font-display text-2xl font-semibold">{heading}</h2>
        <p className="text-base">{detail}</p>
        <Link href="/" data-tap className={home}>
          Go to Flashdeck
        </Link>
      </div>
    </main>
  );
}
