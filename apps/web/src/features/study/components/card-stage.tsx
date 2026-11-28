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
  return (
    <article
      data-card
      data-testid="card"
      dir="auto"
      className={`card-motion mx-4 flex min-h-0 flex-col overflow-y-auto border border-ink bg-card p-5 ${tilt}`}
      {...motion}
    >
      <p className="mb-3 text-base text-muted">{props.deckTitle}</p>
      <h1 className="font-serif text-3xl leading-tight">{props.face.prompt}</h1>
      {props.face.snippet ? <SnippetView code={props.face.snippet} /> : null}
      {props.offset > 40 ? <p className="mt-4 text-lg text-good">Got it</p> : null}
      {props.offset < -40 ? (
        <p className="mt-4 text-lg text-miss">{"Didn't get it"}</p>
      ) : null}
      {props.showAnswer ? (
        <p data-testid="answer" className="mt-6 font-serif text-2xl">
          {props.face.answer}
        </p>
      ) : null}
      {props.note ? <p className="mt-4 text-base">{props.note}</p> : null}
    </article>
  );
}
