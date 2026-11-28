import { ensureShare, insertCard, insertDeck, insertVariant } from "@flashdeck/db";
import { gotchas } from "@/features/run-it";
import { buildVariants } from "@/features/variants";

import { database } from "./db";

export async function seedGotchas(
  deviceId: string,
): Promise<{ deckId: string; code: string }> {
  const db = await database();
  const deckId = await insertDeck(db, {
    title: "JavaScript gotchas",
    deviceId,
    userId: null,
  });
  for (const [index, gotcha] of gotchas.entries()) {
    await addGotcha(db, deckId, gotcha, index);
  }
  return { deckId, code: await ensureShare(db, deckId) };
}

async function addGotcha(
  db: Awaited<ReturnType<typeof database>>,
  deckId: string,
  gotcha: { title: string; code: string; expected: string },
  index: number,
): Promise<void> {
  const cardId = await insertCard(db, {
    deckId,
    cardType: "code",
    term: gotcha.title,
    definition: gotcha.expected,
    snippet: gotcha.code,
    language: "js",
    position: index,
    flagged: 0,
  });
  const drafts = await buildVariants({
    card: {
      cardType: "code",
      term: gotcha.title,
      definition: gotcha.expected,
      snippet: gotcha.code,
    },
    distractors: [],
    random: Math.random,
  });
  for (const draft of drafts) {
    await insertVariant(db, {
      cardId,
      kind: draft.kind,
      payload: JSON.stringify(draft.payload),
    });
  }
}
