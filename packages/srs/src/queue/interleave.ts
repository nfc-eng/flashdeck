/** Round-robin across decks so one deck cannot fill the front of the queue. */
export function interleave<T>(groups: T[][]): T[] {
  const copies = groups.map((group) => [...group]);
  const mixed: T[] = [];
  let moved = true;
  while (moved) {
    moved = takeOne(copies, mixed);
  }
  return mixed;
}

function takeOne<T>(groups: T[][], mixed: T[]): boolean {
  let moved = false;
  for (const group of groups) {
    const next = group.shift();
    if (!next) continue;
    mixed.push(next);
    moved = true;
  }
  return moved;
}
