export function integerType(dialect: "sqlite" | "pg"): string {
  return dialect === "pg" ? "bigint" : "integer";
}

export function realType(dialect: "sqlite" | "pg"): string {
  return dialect === "pg" ? "double precision" : "real";
}
