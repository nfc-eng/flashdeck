/** Run a snippet with a captured console and no host objects beyond QuickJS. */
export function wrapSnippet(snippet: string): string {
  return `
const __logs = [];
function __show(value) {
  if (typeof value === "string") return value;
  if (value === undefined) return "undefined";
  if (typeof value === "number" || typeof value === "boolean" || value === null) return String(value);
  return JSON.stringify(value);
}
globalThis.console = { log(...args) { __logs.push(args.map(__show).join(" ")); } };
(function () { ${snippet} })();
__logs.join("\\n");
`;
}
