export function UndoRow({
  disabled,
  onUndo,
}: {
  disabled: boolean;
  onUndo: () => void;
}) {
  const look = disabled
    ? "font-normal text-muted no-underline"
    : "font-semibold text-ink underline underline-offset-4";
  return (
    <button
      type="button"
      data-testid="undo"
      className={`flex min-h-12 w-full items-center justify-between text-start text-base ${look}`}
      disabled={disabled}
      onClick={onUndo}
    >
      Undo
      <span className="hint border-2 border-ink bg-paper px-1 font-mono text-sm text-muted">
        Z
      </span>
    </button>
  );
}
