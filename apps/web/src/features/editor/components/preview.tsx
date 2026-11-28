import type { ParsedCard } from "@flashdeck/cards";

import { readyLabel } from "../lib/lines";

export function Preview({
  preview,
  onRows,
}: {
  preview: ParsedCard[];
  onRows: (rows: ParsedCard[]) => void;
}) {
  return (
    <div className="grid gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-sm font-semibold text-muted">Preview</h2>
        <p aria-live="polite" className="text-sm text-muted">
          {readyLabel(preview.length)}
        </p>
      </div>
      <ul>
        {preview.map((row, index) => (
          <Row
            key={`${row.term}-${row.definition}`}
            row={row}
            index={index}
            preview={preview}
            onRows={onRows}
          />
        ))}
      </ul>
    </div>
  );
}

function Row(props: {
  row: ParsedCard;
  index: number;
  preview: ParsedCard[];
  onRows: (rows: ParsedCard[]) => void;
}) {
  const number = String(props.index + 1).padStart(2, "0");
  return (
    <li className="grid gap-2 border-t-2 border-ink py-3">
      <span className="font-mono text-sm text-muted">{number}</span>
      <Field
        label={`Term ${props.row.term}`}
        value={props.row.term}
        onChange={(value) =>
          props.onRows(editRow(props.preview, props.row, "term", value))
        }
      />
      <Field
        label={`Definition ${props.row.definition}`}
        value={props.row.definition}
        onChange={(value) =>
          props.onRows(editRow(props.preview, props.row, "definition", value))
        }
        onEnter={() => props.onRows([...props.preview, { term: "", definition: "" }])}
      />
    </li>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onEnter?: () => void;
}) {
  return (
    <input
      aria-label={props.label}
      value={props.value}
      className="min-h-12 border-2 border-ink bg-card px-3 text-base"
      onChange={(event) => props.onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || !props.onEnter) return;
        event.preventDefault();
        props.onEnter();
      }}
    />
  );
}

function editRow(
  rows: ParsedCard[],
  current: ParsedCard,
  field: "term" | "definition",
  value: string,
): ParsedCard[] {
  return rows.map((row) => (row === current ? { ...row, [field]: value } : row));
}
