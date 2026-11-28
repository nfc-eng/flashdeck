"use client";

import { previewImport, type ImportCard, type ImportIssue } from "@flashdeck/cards";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";

export function ImportForm({ collectionId }: { collectionId: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const preview = useMemo(() => previewImport(text), [text]);
  return (
    <form
      className="grid gap-4"
      onSubmit={(event) =>
        submit(event, {
          collectionId,
          text,
          preview,
          setError,
          push: (href) => router.push(href),
        })
      }
    >
      <label className="grid gap-2 text-base" htmlFor="import-paste">
        Paste JSON, CSV, or one card per line: front, back
        <textarea
          id="import-paste"
          data-testid="import-paste"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setError("");
          }}
          className="min-h-40 border-2 border-ink bg-card p-3 text-base placeholder:text-muted"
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
        <p className="border-l-4 border-miss pl-3 text-base text-miss" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        data-tap
        data-testid="import-commit"
        disabled={preview.cards.length === 0}
        className="min-h-14 bg-ink px-4 text-start text-base font-semibold text-card disabled:opacity-40"
      >
        {commitLabel(preview.cards.length, preview.issues.length)}
      </button>
    </form>
  );
}

function submit(
  event: FormEvent<HTMLFormElement>,
  input: {
    collectionId: string;
    text: string;
    preview: { cards: ImportCard[]; issues: ImportIssue[] };
    setError: (value: string) => void;
    push: (href: string) => void;
  },
): void {
  event.preventDefault();
  if (input.preview.cards.length === 0) {
    input.setError(
      input.preview.issues.length > 0
        ? "Fix the rows before adding them."
        : "Paste at least one card.",
    );
    return;
  }
  const payload =
    input.preview.issues.length > 0 ? rowsOf(input.preview.cards) : input.text;
  void sendImport(input.collectionId, payload).then((message) => {
    if (message) {
      input.setError(message);
      return;
    }
    input.push(`/c/${input.collectionId}`);
  });
}

function FilePick({ onText }: { onText: (text: string) => void }) {
  return (
    <label
      data-tap
      className="inline-flex min-h-12 cursor-pointer items-center border-2 border-ink px-4 text-base"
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
  if (props.cards.length === 0 && props.issues.length === 0) return null;
  return (
    <div className="grid gap-3" data-testid="import-preview">
      <ul className="grid">
        {withKeys(props.cards).map((row, index) => (
          <li key={row.key} className="border-t-2 border-ink py-3">
            <p className="font-mono text-sm">{numberOf(index + 1)}</p>
            <span className="block text-lg font-semibold">{row.card.front}</span>
            <span className="block text-base text-muted">{row.card.back}</span>
          </li>
        ))}
        {props.issues.map((issue) => (
          <li
            key={`${issue.row}-${issue.message}`}
            className="border-t-2 border-miss py-3"
          >
            <p className="font-mono text-sm">{numberOf(issue.row)}</p>
            <p className="text-base text-miss" data-testid="import-issue">
              {`Row ${issue.row}: ${issue.message}`}
            </p>
          </li>
        ))}
      </ul>
      {props.issues.length > 0 ? (
        <p role="alert" className="border-l-4 border-miss pl-3 text-base text-miss">
          {issueSummary(props.issues.length)}
        </p>
      ) : null}
    </div>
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

function commitLabel(cards: number, issues: number): string {
  if (issues > 0 && cards === 0) {
    return issues === 1 ? "Fix 1 row to add cards" : `Fix ${issues} rows to add cards`;
  }
  if (issues > 0) {
    const added = cards === 1 ? "Add 1 card" : `Add ${cards} cards`;
    const skipped = issues === 1 ? "skip 1" : `skip ${issues}`;
    return `${added}, ${skipped}`;
  }
  if (cards === 1) return "Add 1 card";
  if (cards === 0) return "Add cards";
  return `Add ${cards} cards`;
}

function issueSummary(count: number): string {
  if (count === 1) return "1 row needs a front and a back. It will be skipped.";
  return `${count} rows need a front and a back. They will be skipped.`;
}

function numberOf(row: number): string {
  return String(row).padStart(2, "0");
}

function rowsOf(cards: ImportCard[]): string {
  return cards.map((card) => `${card.front}\t${card.back}`).join("\n");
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
