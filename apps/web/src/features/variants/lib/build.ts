import { divergentMutants, mutateSource, runSnippet } from "@/features/run-it";

import { clozeVariant } from "./cloze";
import { pickOneVariant } from "./pick-one";
import { reverseVariant } from "./reverse";
import type { VariantDraft } from "./types";

export type SourceCard = {
  cardType: string;
  term: string;
  definition: string;
  snippet: string | null;
};

/** Build every variant we can without calling a model. */
export async function buildVariants(input: {
  card: SourceCard;
  distractors: string[];
  random: () => number;
}): Promise<VariantDraft[]> {
  if (input.card.cardType === "code" && input.card.snippet) {
    return codeVariants(input.card.snippet, input.card.term);
  }
  return textVariants(input);
}

async function codeVariants(snippet: string, title: string): Promise<VariantDraft[]> {
  const ran = await runSnippet(snippet);
  if (!ran.ok) return [];
  const drafts: VariantDraft[] = [
    {
      kind: "predict-output",
      payload: { prompt: title, snippet, answer: ran.output },
    },
  ];
  const bugs = await divergentMutants(snippet, mutateSource(snippet));
  for (const bug of bugs.slice(0, 2)) {
    const mutant = await runSnippet(bug.source);
    if (!mutant.ok) continue;
    drafts.push({
      kind: "spot-the-bug",
      payload: {
        prompt: bug.note,
        snippet: bug.source,
        answer: mutant.output,
        note: bug.note,
      },
    });
  }
  return drafts;
}

function textVariants(input: {
  card: SourceCard;
  distractors: string[];
  random: () => number;
}): VariantDraft[] {
  const drafts: VariantDraft[] = [];
  const reversed = reverseVariant(input.card.term, input.card.definition);
  const cloze = clozeVariant(input.card.definition);
  const choices = pickOneVariant({
    prompt: input.card.term,
    answer: input.card.definition,
    distractors: input.distractors,
    random: input.random,
  });
  if (reversed) drafts.push(reversed);
  if (cloze) drafts.push(cloze);
  if (choices) drafts.push(choices);
  return drafts;
}
