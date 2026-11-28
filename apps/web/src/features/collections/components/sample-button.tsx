"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SampleButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      data-tap
      className="min-h-12 border border-ink bg-card text-base"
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
      JavaScript gotchas
    </button>
  );
}
