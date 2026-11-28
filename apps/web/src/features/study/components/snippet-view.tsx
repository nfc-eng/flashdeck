"use client";

import hljs from "highlight.js/lib/core";
import javascript from "highlight.js/lib/languages/javascript";

hljs.registerLanguage("javascript", javascript);

export function SnippetView({ code }: { code: string }) {
  const html = hljs.highlight(code, { language: "javascript" }).value;
  return (
    <section
      aria-label="Code"
      tabIndex={0}
      className="mt-4 max-w-full overflow-x-auto border-l-4 border-ink bg-sunken p-3"
    >
      <pre
        data-snippet
        className="font-mono text-base"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </section>
  );
}
