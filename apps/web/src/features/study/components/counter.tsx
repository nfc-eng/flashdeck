import Link from "next/link";

import { ShareLink } from "./share-link";
import type { StudyBundle } from "../lib/types";

export function StudyHeader({
  bundle,
  online,
}: {
  bundle: StudyBundle;
  online: boolean;
}) {
  return (
    <div>
      <div className="flex items-center justify-between px-4">
        <Link href="/" className="inline-flex min-h-12 min-w-12 items-center text-base">
          Close
        </Link>
        <ShareLink url={bundle.shareUrl} title={bundle.title} />
      </div>
      {online ? null : (
        <output className="block bg-sunken px-4 py-2 text-sm">
          You’re offline. Answers are saved on this device and sent when you reconnect.
        </output>
      )}
    </div>
  );
}

export function Counter({ index, total }: { index: number; total: number }) {
  return (
    <p aria-live="polite" className="px-4">
      <span className="sr-only">Card </span>
      <span className="count text-display font-display font-bold tabular-nums tracking-tight text-accent">
        {index}
      </span>
      <span className="text-base text-muted"> of {total}</span>
    </p>
  );
}
