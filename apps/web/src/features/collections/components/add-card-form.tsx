"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type RefObject } from "react";

export function AddCardForm({ collectionId }: { collectionId: string }) {
  const frontRef = useRef<HTMLInputElement>(null);
  const backRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    frontRef.current?.focus();
  }, []);

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        keepAnother(
          collectionId,
          { front: frontRef, back: backRef },
          {
            notice: setNotice,
            error: setError,
          },
        );
      }}
    >
      <FaceField
        id="front"
        label="Front"
        inputRef={frontRef}
        enterKeyHint="next"
        onEnter={() => backRef.current?.focus()}
      />
      <FaceField
        id="back"
        label="Back"
        inputRef={backRef}
        enterKeyHint="done"
        onEnter={() => backRef.current?.form?.requestSubmit()}
      />
      <SaveRow collectionId={collectionId} notice={notice} error={error} />
    </form>
  );
}

function SaveRow(props: { collectionId: string; notice: string; error: string }) {
  return (
    <>
      <p aria-live="polite" className="min-h-6 text-base text-muted">
        {props.notice}
      </p>
      {props.error ? (
        <p role="alert" className="border-l-4 border-miss pl-3 text-miss">
          {props.error}
        </p>
      ) : null}
      <button
        type="submit"
        data-tap
        data-testid="save-card"
        className="inline-flex min-h-14 items-center bg-ink px-4 text-start text-base font-semibold text-card"
      >
        Save and add another
      </button>
      <Link
        href={`/c/${props.collectionId}`}
        data-tap
        className="inline-flex min-h-12 items-center text-base font-semibold text-accent underline underline-offset-4 decoration-2"
      >
        Back to collection
      </Link>
    </>
  );
}

function FaceField(props: {
  id: string;
  label: string;
  inputRef: RefObject<HTMLInputElement | null>;
  enterKeyHint: "next" | "done";
  onEnter: () => void;
}) {
  return (
    <label className="grid gap-2 text-base" htmlFor={props.id}>
      {props.label}
      <input
        id={props.id}
        ref={props.inputRef}
        required
        autoComplete="off"
        enterKeyHint={props.enterKeyHint}
        className="min-h-12 border-2 border-ink bg-card px-3 text-base placeholder:text-muted"
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          props.onEnter();
        }}
      />
    </label>
  );
}

function keepAnother(
  collectionId: string,
  fields: {
    front: RefObject<HTMLInputElement | null>;
    back: RefObject<HTMLInputElement | null>;
  },
  set: { notice: (value: string) => void; error: (value: string) => void },
): void {
  const front = fields.front.current?.value ?? "";
  const back = fields.back.current?.value ?? "";
  void saveCard(collectionId, front, back).then((message) => {
    showSave(message, { front: fields.front.current, back: fields.back.current }, set);
  });
}

function showSave(
  message: string | null,
  fields: { front: HTMLInputElement | null; back: HTMLInputElement | null },
  set: { notice: (value: string) => void; error: (value: string) => void },
): void {
  if (message) {
    set.error(message);
    set.notice("");
    return;
  }
  if (fields.front) fields.front.value = "";
  if (fields.back) fields.back.value = "";
  set.error("");
  set.notice("Saved.");
  fields.front?.focus();
}

async function saveCard(
  collectionId: string,
  front: string,
  back: string,
): Promise<string | null> {
  const response = await fetch(`/api/collections/${collectionId}/cards`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ front, back }),
  });
  if (response.ok) return null;
  const body = (await response.json()) as { error?: string };
  return body.error ?? "Could not save that card.";
}
