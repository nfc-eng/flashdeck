import type { ParsedCard } from "@flashdeck/cards";

export async function submitDeck(input: {
  title: string;
  cards: ParsedCard[];
  go: (href: string) => void;
  setSaving: (value: boolean) => void;
  setFailed: (value: boolean) => void;
}) {
  input.setSaving(true);
  input.setFailed(false);
  const code = await saveDeck(input.title, input.cards);
  input.setSaving(false);
  if (!code) {
    input.setFailed(true);
    return;
  }
  input.go(`/d/${code}`);
}

async function saveDeck(title: string, cards: ParsedCard[]): Promise<string | null> {
  const response = await fetch("/api/decks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: title || "Untitled deck", cards }),
  });
  if (!response.ok) return null;
  const body = (await response.json()) as { code?: string };
  return body.code ?? null;
}
