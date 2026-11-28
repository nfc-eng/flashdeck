"use client";

import hljs from "highlight.js/lib/core";
import javascript from "highlight.js/lib/languages/javascript";

hljs.registerLanguage("javascript", javascript);

export function SnippetView({ code }: { code: string }) {
  const html = hljs.highlight(code, { language: "javascript" }).value;
  return (
    <pre
      data-snippet
      className="mt-4 max-w-full overflow-x-auto font-mono text-base leading-relaxed"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
