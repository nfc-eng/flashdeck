import Link from "next/link";

export function NothingDue({ title }: { title: string }) {
  return (
    <main className="mx-auto grid max-w-xl gap-4 p-4">
      <h1 className="text-balance font-display text-2xl font-semibold tracking-tight">
        Nothing due in {title}
      </h1>
      <p className="text-pretty text-base">Cards come back on their schedule.</p>
      <Link
        href="/"
        className="inline-flex min-h-14 items-center bg-ink px-4 text-base font-semibold text-card"
      >
        Back to decks
      </Link>
    </main>
  );
}

export function SessionDone({ reviewed }: { reviewed: number }) {
  const label = reviewed === 1 ? "card reviewed" : "cards reviewed";
  return (
    <main className="mx-auto grid max-w-xl gap-4 p-4">
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        Done for today
      </h1>
      <p>
        <span className="count text-display font-display font-bold tracking-tight text-accent tabular-nums">
          {reviewed}
        </span>{" "}
        <span className="text-xl font-semibold">{label}</span>
      </p>
      <p className="text-pretty text-base">The next ones come back on the schedule.</p>
      <Link
        href="/"
        className="inline-flex min-h-14 items-center bg-ink px-4 text-base font-semibold text-card"
      >
        Back to decks
      </Link>
    </main>
  );
}

export function RoundDone(props: {
  cards: number;
  hits: number | null;
  misses: number | null;
  warn: boolean;
  onContinue: () => void;
}) {
  return (
    <main className="mx-auto grid max-w-xl gap-4 p-4">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Round done</h1>
      <p>
        <span className="count text-display font-display font-bold tracking-tight text-accent tabular-nums">
          {props.cards}
        </span>{" "}
        <span className="text-xl font-semibold">cards this round</span>
      </p>
      <Tally hits={props.hits} misses={props.misses} warn={props.warn} />
      <div className="grid gap-3 border-t-4 border-ink pt-4">
        <button
          type="button"
          className="min-h-14 bg-ink px-4 text-start text-base font-semibold text-card"
          onClick={props.onContinue}
        >
          Keep going
        </button>
        <Link
          href="/"
          className="inline-flex min-h-14 items-center border-2 border-ink bg-card px-4 text-base font-semibold"
        >
          Stop for now
        </Link>
      </div>
    </main>
  );
}

function Tally(props: { hits: number | null; misses: number | null; warn: boolean }) {
  if (props.hits === null || props.misses === null) return null;
  return (
    <>
      <p className="text-base">
        {props.hits} got it, {props.misses} didn’t
      </p>
      {props.warn ? (
        <p className="text-pretty text-base">
          Missed cards come back sooner. That’s how this works.
        </p>
      ) : null}
    </>
  );
}
