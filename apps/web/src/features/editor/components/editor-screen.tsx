"use client";

import { previewImport } from "@flashdeck/cards";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { emptyHint, skipNotice } from "../notice";

type Row = { term: string; definition: string };

export function EditorScreen() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [paste, setPaste] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const parsed = useMemo(() => previewImport(paste), [paste]);
  const preview = rows.length > 0 ? rows : toRows(parsed.cards);
  const notice = skipNotice(parsed.issues.length);

  return (
    <form
      className="mx-auto grid min-w-0 max-w-xl gap-4 p-4 pb-28"
      onSubmit={(event) => {
        event.preventDefault();
        void save(title, preview).then((code) => {
          if (code) router.push(`/d/${code}`);
        });
      }}
    >
      <TitleField title={title} onTitle={setTitle} />
      <PasteField
        paste={paste}
        onPaste={(value) => {
          setPaste(value);
          setRows([]);
        }}
      />
      {paste.trim() === "" ? (
        <p className="text-pretty text-base text-muted">{emptyHint}</p>
      ) : null}
      <RowList preview={preview} onRows={setRows} />
      {notice ? <SkipNote text={notice} /> : null}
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

function TitleField(props: { title: string; onTitle: (value: string) => void }) {
  return (
    <label className="grid gap-2 text-base" htmlFor="title">
      Deck title
      <input
        id="title"
        value={props.title}
        onChange={(event) => props.onTitle(event.target.value)}
        className="min-h-12 w-full min-w-0 border border-ink bg-card px-3 text-base"
      />
    </label>
  );
}

function PasteField(props: { paste: string; onPaste: (value: string) => void }) {
  return (
    <label className="grid min-w-0 gap-2 text-base" htmlFor="paste">
      Paste or type your cards
      <textarea
        id="paste"
        data-testid="paste"
        value={props.paste}
        onChange={(event) => props.onPaste(event.target.value)}
        className="min-h-40 w-full min-w-0 border border-ink bg-card p-3 text-base"
      />
    </label>
  );
}

function SkipNote({ text }: { text: string }) {
  return (
    <output data-testid="skip-notice" aria-live="polite" className="block text-base">
      {text}
    </output>
  );
}

function RowList(props: { preview: Row[]; onRows: (rows: Row[]) => void }) {
  return (
    <ul className="grid min-w-0 gap-3">
      {props.preview.map((row) => (
        <li key={`${row.term}-${row.definition}`} className="grid min-w-0 gap-2">
          <input
            aria-label={`Term ${row.term}`}
            value={row.term}
            className="min-h-12 w-full min-w-0 border border-ink bg-card px-3 text-base"
            onChange={(event) =>
              props.onRows(editRow(props.preview, row, "term", event.target.value))
            }
          />
          <input
            aria-label={`Definition ${row.definition}`}
            value={row.definition}
            className="min-h-12 w-full min-w-0 border border-ink bg-card px-3 text-base"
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

function toRows(cards: { front: string; back: string }[]): Row[] {
  return cards.map((card) => ({ term: card.front, definition: card.back }));
}

function editRow(
  rows: Row[],
  current: Row,
  field: "term" | "definition",
  value: string,
): Row[] {
  return rows.map((row) => (row === current ? { ...row, [field]: value } : row));
}

async function save(title: string, cards: Row[]): Promise<string | null> {
  const response = await fetch("/api/decks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: title || "Untitled deck", cards }),
  });
  if (!response.ok) return null;
  const body = (await response.json()) as { code?: string };
  return body.code ?? null;
}
