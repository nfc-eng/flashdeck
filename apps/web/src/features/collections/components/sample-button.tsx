"use client";

import { gotchas } from "@/features/run-it";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SampleButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      data-tap
      className="min-h-14 border-2 border-ink bg-card px-4 text-start text-base font-semibold"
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
      <span className="block">JavaScript gotchas</span>
      <span
        className="block text-base font-normal text-muted"
        data-testid="sample-count"
      >
        {`${gotchas.length} cards to try the app`}
      </span>
    </button>
  );
}
