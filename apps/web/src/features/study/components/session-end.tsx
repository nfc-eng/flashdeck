import Link from "next/link";

const home = "mt-6 inline-block min-h-12 bg-ink px-4 py-3 text-base text-card";

export function SessionEnd(props: {
  reviewed: number;
  leftOut: number;
  title: string;
}) {
  const ending = endCopy(props.reviewed, props.leftOut, props.title);
  return (
    <section className="grid min-h-dvh place-items-center p-6">
      <div>
        <h1 className="font-serif text-3xl">{ending.heading}</h1>
        <p className="mt-3 max-w-sm text-base">{ending.detail}</p>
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
