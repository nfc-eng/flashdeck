import type { ReactNode } from "react";

import { stackLayers } from "../lib/present/screen";

export function Stack({
  remaining,
  children,
}: {
  remaining: number;
  children: ReactNode;
}) {
  return (
    <div className="stack" data-stack={stackLayers(remaining)}>
      {children}
    </div>
  );
}
