export function GradeButtons({
  onSwipe,
}: {
  onSwipe: (swipe: "left" | "right") => void;
}) {
  return (
    <div className="grid grid-cols-2 divide-x-2 divide-ink border-2 border-ink">
      <button
        type="button"
        data-testid="miss"
        className="flex min-h-14 items-center justify-between bg-miss-bg px-3 text-start text-base font-semibold text-miss active:bg-ink active:text-card"
        onClick={() => onSwipe("left")}
      >
        Didn’t get it
        <Hint>←</Hint>
      </button>
      <button
        type="button"
        data-testid="got-it"
        className="flex min-h-14 items-center justify-between bg-good-bg px-3 text-start text-base font-semibold text-good active:bg-ink active:text-card"
        onClick={() => onSwipe("right")}
      >
        Got it
        <Hint>→</Hint>
      </button>
    </div>
  );
}

function Hint({ children }: { children: string }) {
  return (
    <span className="hint border-2 border-ink bg-paper px-1 font-mono text-sm text-muted">
      {children}
    </span>
  );
}
