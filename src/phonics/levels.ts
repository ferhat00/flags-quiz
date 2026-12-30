import type { PhonicsLevel } from "./words";

export const PHONICS_ORDER: PhonicsLevel[] = ["three", "four", "five"];

// choices is the count for first sound, missing sound and read it.
// extraTiles are spare sounds mixed into the build tray.
export const PHONICS_LEVELS: Record<
  PhonicsLevel,
  { label: string; ages: string; letters: number; sounds: string; points: number; choices: number; extraTiles: number }
> = {
  three: { label: "3 letters", ages: "5 to 6", letters: 3, sounds: "Short sounds like cat and sun", points: 10, choices: 3, extraTiles: 0 },
  four: { label: "4 letters", ages: "6 to 7", letters: 4, sounds: "Sound pairs like ship and frog", points: 20, choices: 4, extraTiles: 1 },
  five: { label: "5 letters", ages: "7 to 8", letters: 5, sounds: "Long sounds like train and snake", points: 30, choices: 4, extraTiles: 2 },
};

export function nextPhonicsLevel(level: PhonicsLevel): PhonicsLevel | null {
  const index = PHONICS_ORDER.indexOf(level);
  return PHONICS_ORDER[index + 1] ?? null;
}
