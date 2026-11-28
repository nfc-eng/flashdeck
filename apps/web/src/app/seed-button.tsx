"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SeedButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      className="min-h-14 border-2 border-ink bg-card px-4 py-3 text-start text-base font-semibold"
      disabled={pending}
      onClick={() => {
        setPending(true);
        void fetch("/api/seed", { method: "POST" })
          .then((response) => response.json())
          .then((body: { deckId?: string }) => {
            if (body.deckId) router.push(`/study/${body.deckId}?face=predict-output`);
          })
          .finally(() => setPending(false));
      }}
    >
      <span className="block">Add a sample collection</span>
      <span className="block text-sm font-normal text-muted">
        JavaScript gotchas to try the app
      </span>
    </button>
  );
}
