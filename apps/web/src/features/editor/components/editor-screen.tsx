"use client";

import { parseCards, type ParsedCard } from "@flashdeck/cards";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { submitDeck } from "../lib/save";
import { skippedLine } from "../lib/lines";
import { Preview } from "./preview";

export function EditorScreen() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [paste, setPaste] = useState("");
  const [rows, setRows] = useState<ParsedCard[]>([]);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const parsed = useMemo(() => parseCards(paste), [paste]);
  const preview = rows.length > 0 ? rows : parsed.cards;
  return (
    <form
      className="grid gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        void submitDeck({
          title,
          cards: preview,
          go: (href) => router.push(href),
          setSaving,
          setFailed,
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
      <Preview preview={preview} onRows={setRows} />
      {parsed.skipped.map((row) => (
        <p key={row.raw} className="border-l-4 border-miss pl-3 text-miss">
          Line {skippedLine(paste, row.raw)} skipped: {row.reason}.
        </p>
      ))}
      {failed ? (
        <p role="alert" className="text-miss">
          We couldn’t save your deck. Your cards are still here. Check your connection
          and try again.
        </p>
      ) : null}
      {preview.length === 0 ? (
        <p className="text-sm text-muted">Add at least one card to save.</p>
      ) : null}
      <button
        type="submit"
        data-testid="done"
        className="min-h-14 bg-ink px-4 text-start text-base font-semibold text-card disabled:bg-sunken disabled:text-muted"
        disabled={saving || preview.length === 0}
      >
        {saving ? "Saving…" : "Save deck"}
      </button>
    </form>
  );
}

function TitleField({
  title,
  onTitle,
}: {
  title: string;
  onTitle: (value: string) => void;
}) {
  return (
    <label className="grid gap-2 text-base font-semibold" htmlFor="title">
      Deck title
      <input
        id="title"
        value={title}
        placeholder="Spanish, week 3"
        onChange={(event) => onTitle(event.target.value)}
        className="min-h-12 border-2 border-ink bg-card px-3 text-base font-normal"
      />
    </label>
  );
}

function PasteField({
  paste,
  onPaste,
}: {
  paste: string;
  onPaste: (value: string) => void;
}) {
  return (
    <div className="grid gap-2">
      <label className="text-base font-semibold" htmlFor="paste">
        Paste or type your cards
      </label>
      <p id="paste-help" className="text-sm text-muted">
        One card per line. Put the term first, then a tab, dash, colon, or comma, then
        the definition.
      </p>
      <textarea
        id="paste"
        data-testid="paste"
        aria-describedby="paste-help"
        value={paste}
        onChange={(event) => onPaste(event.target.value)}
        className="min-h-40 border-2 border-ink bg-card p-3 text-base"
      />
    </div>
  );
}
