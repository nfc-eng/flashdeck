import type { Face } from "../lib/face";
import { SnippetView } from "./snippet-view";

export function CardStage(props: {
  face: Face;
  showAnswer: boolean;
  deckTitle: string;
  note: string | null;
  offset: number;
  rotation: number;
  onReveal: () => void;
}) {
  const tilt = props.offset === 0 ? "" : props.offset > 0 ? "bg-good-bg" : "bg-miss-bg";
  const motion = props.offset === 0 ? {} : shift(props.offset, props.rotation);
  const stacked = props.face.choices === null;
  const canFlip = stacked && !props.showAnswer;
  const frame = `card-motion flex h-full min-h-0 flex-1 flex-col overflow-y-auto border-4 border-ink bg-card p-5 text-start ${tilt}`;
  return (
    <div className={`flex h-full min-h-0 flex-col ${stacked ? "stack relative" : ""}`}>
      <article
        data-card
        data-testid="card"
        dir="auto"
        className={`relative ${frame}`}
        {...motion}
      >
        <CardBody {...props} />
        {canFlip ? (
          <button
            type="button"
            data-testid="flip-card"
            aria-label="Show answer"
            className="absolute inset-0 bg-transparent"
            onClick={props.onReveal}
          />
        ) : null}
      </article>
    </div>
  );
}

function shift(offset: number, rotation: number) {
  return { style: { transform: `translateX(${offset}px) rotate(${rotation}deg)` } };
}

function CardBody(props: {
  face: Face;
  showAnswer: boolean;
  deckTitle: string;
  note: string | null;
  offset: number;
}) {
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-muted">{props.deckTitle}</p>
        <SwipeLabel offset={props.offset} />
      </div>
      <h1 className="track mt-4 font-display text-2xl font-semibold leading-tight">
        {props.face.prompt}
      </h1>
      {props.face.snippet ? <SnippetView code={props.face.snippet} /> : null}
      {props.showAnswer ? <Answer answer={props.face.answer} /> : null}
      {props.note ? <p className="mt-4 text-base">{props.note}</p> : null}
    </>
  );
}

function Answer({ answer }: { answer: string }) {
  return (
    <div className="mt-4 border-t-2 border-ink pt-4">
      <p data-testid="answer" className="text-xl font-semibold">
        {answer}
      </p>
    </div>
  );
}

function SwipeLabel({ offset }: { offset: number }) {
  if (offset > 40) return <span className="text-lg font-semibold text-good">Got it</span>;
  if (offset < -40) {
    return <span className="text-lg font-semibold text-miss">{"Didn't get it"}</span>;
  }
  return null;
}
