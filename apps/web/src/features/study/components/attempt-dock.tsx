import type { Face } from "../lib/face";

export function AttemptDock(props: {
  face: Face;
  attempt: string;
  onAttempt: (value: string) => void;
  onLock: () => void;
}) {
  if (props.face.choices) return <Choices {...props} choices={props.face.choices} />;
  const label = props.face.snippet ? "What does this print?" : "Type the answer";
  return (
    <div className="grid gap-3">
      <label className="text-base font-semibold" htmlFor="prediction">
        {label}
      </label>
      <textarea
        id="prediction"
        data-testid="prediction"
        className="min-h-12 border-2 border-ink bg-card p-3 font-mono text-base"
        value={props.attempt}
        onChange={(event) => props.onAttempt(event.target.value)}
      />
      <button
        type="button"
        data-testid="lock-answer"
        className="min-h-14 bg-ink px-4 text-start text-base font-semibold text-card hover:bg-accent active:bg-accent"
        onClick={props.onLock}
      >
        Lock answer
      </button>
    </div>
  );
}

function Choices(props: {
  choices: string[];
  onAttempt: (value: string) => void;
  onLock: () => void;
}) {
  return (
    <div className="grid gap-3">
      <p className="text-base font-semibold">Pick one</p>
      <div className="grid divide-y-2 divide-ink border-2 border-ink">
        {props.choices.map((choice) => (
          <button
            key={choice}
            type="button"
            data-testid="choice"
            className="min-h-14 bg-card px-3 text-start text-base"
            onClick={() => {
              props.onAttempt(choice);
              props.onLock();
            }}
          >
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
}
