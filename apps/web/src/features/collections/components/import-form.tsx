"use client";

import { previewImport, type ImportCard, type ImportIssue } from "@flashdeck/cards";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";

export function ImportForm({ collectionId }: { collectionId: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const preview = useMemo(() => previewImport(text), [text]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const blocked = blockReason(preview.cards.length, preview.issues.length);
    if (blocked) {
      setError(blocked);
      return;
    }
    void sendImport(collectionId, text).then((message) => {
      if (message) {
        setError(message);
        return;
      }
      router.push(`/c/${collectionId}`);
    });
  }

  return (
    <form className="grid gap-4" onSubmit={onSubmit}>
      <label className="grid gap-2 text-base" htmlFor="import-paste">
        Paste JSON, CSV, or front - back lines
        <textarea
          id="import-paste"
          data-testid="import-paste"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setError("");
          }}
          className="min-h-40 border border-ink bg-card p-3 text-base"
        />
      </label>
      <FilePick
        onText={(value) => {
          setText(value);
          setError("");
        }}
      />
      <Preview cards={preview.cards} issues={preview.issues} />
      {error ? (
        <p className="text-miss" role="alert">
          {error}
        </p>
      ) : null}
      {preview.issues.length === 0 ? (
        <button
          type="submit"
          data-tap
          data-testid="import-commit"
          className="flex min-h-12 items-center justify-center bg-ink px-4 text-base text-card"
        >
          {addLabel(preview.cards.length)}
        </button>
      ) : null}
    </form>
  );
}

function FilePick({ onText }: { onText: (text: string) => void }) {
  return (
    <label
      data-tap
      className="inline-flex min-h-12 cursor-pointer items-center border border-ink px-4 text-base"
    >
      Choose a file
      <input
        type="file"
        accept=".json,.csv,.tsv,.txt,text/csv,application/json"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void file.text().then(onText);
        }}
      />
    </label>
  );
}

function Preview(props: { cards: ImportCard[]; issues: ImportIssue[] }) {
  return (
    <div className="grid gap-3">
      <CardPreview cards={withKeys(props.cards)} />
      {props.issues.map((issue) => (
        <p
          key={`${issue.row}-${issue.message}`}
          className="text-miss"
          role="alert"
          data-testid="import-issue"
        >
          Row {issue.row}: {issue.message}
        </p>
      ))}
    </div>
  );
}

function CardPreview({ cards }: { cards: { key: string; card: ImportCard }[] }) {
  if (cards.length === 0) return null;
  return (
    <ul className="grid gap-2" data-testid="import-preview">
      {cards.map((row) => (
        <li key={row.key} className="border border-ink bg-card px-3 py-3">
          <span className="block text-base">{row.card.front}</span>
          <span className="block text-base text-muted">{row.card.back}</span>
        </li>
      ))}
    </ul>
  );
}

function withKeys(cards: ImportCard[]): { key: string; card: ImportCard }[] {
  const seen = new Map<string, number>();
  return cards.map((card) => {
    const base = `${card.front}\n${card.back}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return { key: `${base}#${count}`, card };
  });
}

function blockReason(cards: number, issues: number): string | null {
  if (issues > 0) return "Fix the rows before adding them.";
  if (cards === 0) return "Paste at least one card.";
  return null;
}

function addLabel(count: number): string {
  if (count === 0) return "Add cards";
  if (count === 1) return "Add 1 card";
  return `Add ${count} cards`;
}

async function sendImport(collectionId: string, text: string): Promise<string | null> {
  const response = await fetch(`/api/collections/${collectionId}/import`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (response.ok) return null;
  const body = (await response.json()) as { error?: string };
  return body.error ?? "Could not import these cards.";
}
