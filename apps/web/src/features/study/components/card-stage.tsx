import type { Face } from "../lib/face";
import { SnippetView } from "./snippet-view";

export function CardStage(props: {
  face: Face;
  showAnswer: boolean;
  deckTitle: string;
  note: string | null;
  offset: number;
  rotation: number;
}) {
  const tilt = props.offset === 0 ? "" : props.offset > 0 ? "bg-good-bg" : "bg-miss-bg";
  const motion =
    props.offset === 0
      ? {}
      : {
          style: {
            transform: `translateX(${props.offset}px) rotate(${props.rotation}deg)`,
          },
        };
  const stacked = props.face.choices === null;
  return (
    <div className="grid min-h-0 min-w-0 content-start">
      <p
        className={`flex min-h-7 items-center px-4 text-sm whitespace-nowrap ${
          props.offset < 0 ? "justify-end" : "justify-start"
        }`}
      >
        <SwipeLabel offset={props.offset} />
      </p>
      <div className={stacked ? "stack relative mx-4" : "mx-4"}>
        <article
          data-card
          data-testid="card"
          dir="auto"
          className={`card-motion flex min-h-0 flex-col overflow-y-auto border-4 border-ink bg-card p-5 ${tilt}`}
          {...motion}
        >
          <p className="mb-3 text-base text-muted">{props.deckTitle}</p>
          <h1 className="font-display text-2xl font-semibold leading-tight">
            {props.face.prompt}
          </h1>
          {props.face.snippet ? <SnippetView code={props.face.snippet} /> : null}
          {props.showAnswer ? (
            <p data-testid="answer" className="mt-6 font-display text-2xl">
              {props.face.answer}
            </p>
          ) : null}
          {props.note ? <p className="mt-4 text-base">{props.note}</p> : null}
        </article>
      </div>
    </div>
  );
}

function SwipeLabel({ offset }: { offset: number }) {
  if (offset > 40) return <span className="bg-good px-2 py-1 text-card">Got it</span>;
  if (offset < -40) {
    return <span className="bg-miss px-2 py-1 text-card">{"Didn't get it"}</span>;
  }
  return null;
}
