export type CollectionSummary = {
  id: string;
  title: string;
  cards: number;
  due: number;
};

export function fullest(collections: CollectionSummary[]): CollectionSummary | null {
  if (collections.length === 0) return null;
  return collections.reduce((best, item) => (item.due > best.due ? item : best));
}
