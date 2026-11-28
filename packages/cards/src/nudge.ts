/** A card that states two facts is harder to schedule than two cards. */
export function needsSplit(definition: string): boolean {
  const sentences = definition
    .split(/[.!?]+\s/u)
    .filter((part) => part.trim().length > 0);
  return sentences.length >= 2 || definition.length > 180;
}
