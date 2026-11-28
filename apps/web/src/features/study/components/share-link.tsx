"use client";

import { useState } from "react";

import { shareLink } from "../lib/share";

export function ShareLink({ url, title }: { url: string; title: string }) {
  const [note, setNote] = useState("Share");
  return (
    <button
      type="button"
      data-testid="share"
      className="inline-flex min-h-12 min-w-12 items-center justify-end text-base font-semibold text-accent underline underline-offset-4 decoration-2"
      onClick={() => {
        const share =
          typeof navigator.share === "function"
            ? (data: { title: string; url: string }) => navigator.share(data)
            : undefined;
        void shareLink({
          url,
          title,
          ...(share ? { share } : {}),
          write: (value) => navigator.clipboard.writeText(value),
        }).then(setNote);
      }}
    >
      {note}
    </button>
  );
}
