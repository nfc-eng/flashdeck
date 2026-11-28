"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function NameForm() {
  const router = useRouter();
  const nameRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const title = new FormData(event.currentTarget).get("title");
        const name = typeof title === "string" ? title.trim() : "";
        if (!name) {
          setError("Give it a name.");
          return;
        }
        void create(name).then((result) => {
          if ("error" in result) {
            setError(result.error);
            return;
          }
          router.push(`/c/${result.id}`);
        });
      }}
    >
      <label className="grid gap-2 text-base" htmlFor="collection-name">
        Name
        <input
          id="collection-name"
          name="title"
          ref={nameRef}
          required
          autoComplete="off"
          enterKeyHint="done"
          placeholder="e.g. Spanish, week 3"
          className="min-h-12 border-2 border-ink bg-card px-3 text-base placeholder:text-muted"
        />
      </label>
      {error ? (
        <p role="alert" className="border-l-4 border-miss pl-3 text-miss">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        data-tap
        className="inline-flex min-h-14 items-center bg-ink px-4 text-start text-base font-semibold text-card"
      >
        Create
      </button>
    </form>
  );
}

async function create(title: string): Promise<{ id: string } | { error: string }> {
  const response = await fetch("/api/collections", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title }),
  });
  const body = (await response.json()) as { id?: string; error?: string };
  if (!response.ok || !body.id) {
    return { error: "We couldn’t save it. Check your connection and try again." };
  }
  return { id: body.id };
}
