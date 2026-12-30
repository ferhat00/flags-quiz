// Each player keeps the words they got right as stickers, keyed by player id.
export type StickerBook = Record<string, string[]>;

export function addStickers(
  book: StickerBook,
  playerId: string,
  words: readonly string[],
): { book: StickerBook; fresh: string[] } {
  const have = new Set(book[playerId] ?? []);
  const fresh = [...new Set(words)].filter((word) => !have.has(word));
  if (fresh.length === 0) return { book, fresh };
  return { book: { ...book, [playerId]: [...(book[playerId] ?? []), ...fresh] }, fresh };
}

export function dropStickers(book: StickerBook, playerId: string): StickerBook {
  return Object.fromEntries(Object.entries(book).filter(([id]) => id !== playerId));
}
