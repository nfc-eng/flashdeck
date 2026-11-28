const alphabet = "23456789abcdefghijkmnpqrstuvwxyz";

export function newId(): string {
  return crypto.randomUUID();
}

/** Eight characters, no lookalikes, separate from the internal id. */
export function shortCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return [...bytes].map((byte) => alphabet[byte % alphabet.length] ?? "2").join("");
}
