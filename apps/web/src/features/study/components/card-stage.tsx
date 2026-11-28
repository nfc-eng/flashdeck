import type { Face } from "../lib/face";
import { cardTint, promptClass, showChip, type SwipeSide } from "../lib/present/screen";
import { SnippetView } from "./snippet-view";

const fills = { good: "bg-good-bg", miss: "bg-miss-bg" };

export function CardStage(props: {
  face: Face;
  showAnswer: boolean;
  deckTitle: string;
  phase: string;
  pending: SwipeSide | null;
  offset: number;
  rotation: number;
  dragging: boolean;
  exit: SwipeSide | null;
}) {
  const tint = cardTint(props.offset, props.pending);
  const fill = tint ? fills[tint] : "bg-card";
  return (
    <article
      data-card
      data-testid="card"
      data-dragging={props.dragging ? "true" : undefined}
      data-exit={props.exit ?? undefined}
      dir="auto"
      className={`card-motion flex min-h-0 flex-col overflow-y-auto p-5 ${fill}`}
      style={props.offset === 0 ? undefined : dragStyle(props.offset, props.rotation)}
    >
      <CardCopy {...props} chip={showChip(props.offset, props.pending)} />
    </article>
  );
}

function dragStyle(offset: number, rotation: number) {
  return { transform: `translateX(${offset}px) rotate(${rotation}deg)` };
}

function CardCopy(props: {
  face: Face;
  showAnswer: boolean;
  deckTitle: string;
  phase: string;
  pending: SwipeSide | null;
  chip: "good" | "miss" | null;
}) {
  return (
    <>
      <div className="mb-4 flex items-start justify-between gap-4">
        <p className="text-sm font-semibold text-muted">{props.deckTitle}</p>
        <Chip chip={props.chip} />
      </div>
      <h1
        className={`font-display font-semibold tracking-tight text-balance ${promptClass(props.face.prompt)}`}
      >
        {props.face.prompt}
      </h1>
      {props.face.snippet ? <SnippetView code={props.face.snippet} /> : null}
      <Result phase={props.phase} pending={props.pending} />
      {props.showAnswer ? (
        <p
          data-testid="answer"
          className="mt-4 border-t-2 border-ink pt-4 text-xl font-semibold"
        >
          {props.face.answer}
        </p>
      ) : null}
    </>
  );
}

function Chip({ chip }: { chip: "good" | "miss" | null }) {
  if (chip === "good") return <p className="text-lg font-semibold text-good">Got it</p>;
  if (chip === "miss")
    return <p className="text-lg font-semibold text-miss">Didn’t get it</p>;
  return null;
}

function Result(props: { phase: string; pending: SwipeSide | null }) {
  if (props.phase !== "feedback") return null;
  const missed = props.pending === "left";
  return (
    <p className={`mt-4 text-xl font-semibold ${missed ? "text-miss" : "text-good"}`}>
      {missed ? "Not quite" : "Correct"}
    </p>
  );
}
