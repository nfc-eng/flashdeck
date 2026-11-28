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
  attempt: string;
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
      <CardCopy
        face={props.face}
        showAnswer={props.showAnswer}
        deckTitle={props.deckTitle}
        phase={props.phase}
        pending={props.pending}
        attempt={props.attempt}
        chip={showChip(props.offset, props.pending)}
      />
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
  attempt: string;
  chip: "good" | "miss" | null;
}) {
  const side = props.chip === "miss" ? "justify-end" : "justify-start";
  return (
    <>
      <div className={`mb-3 flex min-h-7 ${side}`}>
        <Chip chip={props.chip} />
      </div>
      <p className="mb-4 text-sm font-semibold text-muted">{props.deckTitle}</p>
      <h1
        className={`font-display font-semibold tracking-tight text-balance ${promptClass(props.face.prompt)}`}
      >
        {props.face.prompt}
      </h1>
      {props.face.snippet ? <SnippetView code={props.face.snippet} /> : null}
      {props.phase === "rate" && props.attempt ? (
        <p className="mt-4 border-t-2 border-ink pt-4 font-mono text-base">
          Your answer: {props.attempt}
        </p>
      ) : null}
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
  if (chip === "good") {
    return (
      <p
        data-testid="swipe-chip"
        className="whitespace-nowrap text-lg font-semibold text-good"
      >
        Got it
      </p>
    );
  }
  if (chip === "miss") {
    return (
      <p
        data-testid="swipe-chip"
        className="whitespace-nowrap text-lg font-semibold text-miss"
      >
        Didn’t get it
      </p>
    );
  }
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
