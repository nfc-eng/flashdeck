"use client";

import { parseCards, type ParsedCard } from "@flashdeck/cards";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export function EditorScreen() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [paste, setPaste] = useState("");
  const [rows, setRows] = useState<ParsedCard[]>([]);
  const parsed = useMemo(() => parseCards(paste), [paste]);
  const preview = rows.length > 0 ? rows : parsed.cards;

  return (
    <form
      className="mx-auto grid max-w-xl gap-4 p-4 pb-28"
      onSubmit={(event) => {
        event.preventDefault();
        void save(title, preview).then((code) => {
          if (code) router.push(`/d/${code}`);
        });
      }}
    >
      <label className="grid gap-2 text-base" htmlFor="title">
        Deck title
        <input
          id="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="min-h-12 border border-ink bg-card px-3 text-base"
        />
      </label>
      <label className="grid gap-2 text-base" htmlFor="paste">
        Paste or type your cards
        <textarea
          id="paste"
          data-testid="paste"
          value={paste}
          onChange={(event) => {
            setPaste(event.target.value);
            setRows([]);
          }}
          className="min-h-40 border border-ink bg-card p-3 text-base"
        />
      </label>
      <RowList preview={preview} onRows={setRows} />
      {parsed.skipped.map((row) => (
        <p key={row.raw} className="text-miss">
          Skipped: {row.raw}. {row.reason}
        </p>
      ))}
      <button
        type="submit"
        data-testid="done"
        className="min-h-12 bg-ink text-base text-card"
      >
        Done
      </button>
    </form>
  );
}

function RowList(props: {
  preview: ParsedCard[];
  onRows: (rows: ParsedCard[]) => void;
}) {
  return (
    <ul className="grid gap-3">
      {props.preview.map((row) => (
        <li key={`${row.term}-${row.definition}`} className="grid gap-2">
          <input
            aria-label={`Term ${row.term}`}
            value={row.term}
            className="min-h-12 border border-ink bg-card px-3 text-base"
            onChange={(event) =>
              props.onRows(editRow(props.preview, row, "term", event.target.value))
            }
          />
          <input
            aria-label={`Definition ${row.definition}`}
            value={row.definition}
            className="min-h-12 border border-ink bg-card px-3 text-base"
            onChange={(event) =>
              props.onRows(
                editRow(props.preview, row, "definition", event.target.value),
              )
            }
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              props.onRows([...props.preview, { term: "", definition: "" }]);
            }}
          />
        </li>
      ))}
    </ul>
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

async function save(title: string, cards: ParsedCard[]): Promise<string | null> {
  const response = await fetch("/api/decks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: title || "Untitled deck", cards }),
  });
  if (!response.ok) return null;
  const body = (await response.json()) as { code?: string };
  return body.code ?? null;
}
