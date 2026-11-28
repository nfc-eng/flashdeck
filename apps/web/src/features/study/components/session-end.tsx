import Link from "next/link";

const home =
  "mt-6 inline-flex min-h-14 items-center bg-ink px-4 text-start text-base font-semibold text-card";

export function SessionEnd(props: {
  reviewed: number;
  leftOut: number;
  title: string;
}) {
  const ending = endCopy(props.reviewed, props.leftOut, props.title);
  return (
    <section className="mx-auto grid min-h-dvh w-full max-w-xl content-start gap-3 p-4">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          {ending.heading}
        </h1>
        <p className="mt-3 text-base">{ending.detail}</p>
        <Link href="/" className={home}>
          Back to collections
        </Link>
      </div>
    </section>
  );
}

function endCopy(
  reviewed: number,
  leftOut: number,
  title: string,
): { heading: string; detail: string } {
  if (reviewed === 0) {
    return { heading: "Nothing due", detail: "Come back when a card is ready." };
  }
  if (leftOut > 0) {
    return {
      heading: "That's all for today",
      detail: "More cards are waiting for another session.",
    };
  }
  return {
    heading: "Done for today",
    detail: `You finished the cards in ${title}. The next ones come back on the schedule.`,
  };
}
