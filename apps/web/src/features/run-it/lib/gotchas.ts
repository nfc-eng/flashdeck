export type Gotcha = { title: string; code: string; expected: string };

/** Outputs were checked by running the snippets in QuickJS. */
export const gotchas: Gotcha[] = [
  { title: "Number plus string", code: "console.log(1 + '2')", expected: "12" },
  { title: "String minus number", code: "console.log('5' - 1)", expected: "4" },
  { title: "Array plus array", code: "console.log([] + [])", expected: "" },
  {
    title: "Array plus object",
    code: "console.log([] + {})",
    expected: "[object Object]",
  },
  { title: "typeof null", code: "console.log(typeof null)", expected: "object" },
  {
    title: "Boolean of the string false",
    code: "console.log(String(Boolean('false')))",
    expected: "true",
  },
  {
    title: "Empty array is truthy",
    code: "console.log(String(Boolean([])))",
    expected: "true",
  },
  {
    title: "Decimal addition",
    code: "console.log(0.1 + 0.2)",
    expected: "0.30000000000000004",
  },
  {
    title: "Decimal equality",
    code: "console.log(String(0.1 + 0.2 === 0.3))",
    expected: "false",
  },
  {
    title: "Default sort",
    code: "console.log([10, 2, 1].sort().join(','))",
    expected: "1,10,2",
  },
  {
    title: "Sort is case sensitive",
    code: "console.log(['banana','Apple','apple'].sort().join(','))",
    expected: "Apple,apple,banana",
  },
  {
    title: "map parseInt",
    code: "console.log([1, 2, 3].map(parseInt).join(','))",
    expected: "1,NaN,NaN",
  },
  {
    title: "Chained comparison",
    code: "console.log(String(3 < 2 < 1))",
    expected: "true",
  },
  {
    title: "Math.max with no arguments",
    code: "console.log(Math.max())",
    expected: "-Infinity",
  },
  {
    title: "NaN equality",
    code: "console.log(String(NaN === NaN))",
    expected: "false",
  },
  {
    title: "null and undefined",
    code: "console.log(String(null == undefined))",
    expected: "true",
  },
  {
    title: "Spread a string",
    code: "console.log([...'hi'].join(','))",
    expected: "h,i",
  },
  {
    title: "slice shares nothing",
    code: "console.log([1,2,3].slice(1).join(','))",
    expected: "2,3",
  },
  {
    title: "Arrays are references",
    code: "const a = [1, 2]; const b = a; b.push(3); console.log(a.join(','))",
    expected: "1,2,3",
  },
  {
    title: "var hoisting",
    code: "var x = 1; function demo() { console.log(x); var x = 2; } demo();",
    expected: "undefined",
  },
  {
    title: "var in a loop",
    code: "const fns = []; for (var i = 0; i < 3; i++) fns.push(function () { return i; }); console.log(fns.map(function (fn) { return fn(); }).join(','))",
    expected: "3,3,3",
  },
  {
    title: "let in a loop",
    code: "const fns = []; for (let i = 0; i < 3; i++) fns.push(function () { return i; }); console.log(fns.map(function (fn) { return fn(); }).join(','))",
    expected: "0,1,2",
  },
  {
    title: "Method this",
    code: "const obj = { n: 2, get: function () { return this.n; } }; console.log(obj.get())",
    expected: "2",
  },
  {
    title: "Detached this",
    code: "const obj = { n: 2, get: function () { return this && this.n; } }; const get = obj.get; console.log(String(get()))",
    expected: "undefined",
  },
  {
    title: "Promise not yet run",
    code: "let value = 'start'; Promise.resolve().then(function () { value = 'later'; }); console.log(value)",
    expected: "start",
  },
];
