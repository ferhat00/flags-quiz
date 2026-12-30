import { PHONICS_LEVELS } from "./levels";
import { WORDS, type PhonicsLevel, type Word } from "./words";

export type QuestionKind = "first" | "gap" | "build" | "read";

// Each round climbs from hearing one sound to reading a word with no voice help.
export const ROUND_KINDS: QuestionKind[] = [
  "first",
  "first",
  "gap",
  "gap",
  "build",
  "build",
  "build",
  "read",
  "read",
  "read",
];

export type FirstQuestion = { kind: "first"; word: Word; answer: string; choices: string[] };
export type GapQuestion = { kind: "gap"; word: Word; gap: number; answer: string; choices: string[] };
export type BuildQuestion = { kind: "build"; word: Word; tiles: string[] };
export type ReadQuestion = { kind: "read"; word: Word; answer: string; choices: Word[] };
export type Question = FirstQuestion | GapQuestion | BuildQuestion | ReadQuestion;

type Pick = (length: number) => number;

// These pairs start with the same sound, so one is never offered as the wrong answer for the other.
const SAME_SOUND = [
  ["c", "k"],
  ["w", "wh"],
  ["g", "gh"],
];

const VOWEL = /[aeiou]/;

export function buildRound(level: PhonicsLevel, pick: Pick): Question[] {
  const words = draw(WORDS[level], ROUND_KINDS.length, pick);
  return ROUND_KINDS.map((kind, index) => makeQuestion(kind, words[index], level, pick));
}

export function makeQuestion(kind: QuestionKind, word: Word, level: PhonicsLevel, pick: Pick): Question {
  if (kind === "first") return { kind, word, answer: word.parts[0], choices: firstSoundChoices(word, level, pick) };
  if (kind === "gap") {
    const gap = gapIndex(word);
    return { kind, word, gap, answer: word.parts[gap], choices: gapChoices(word, level, pick) };
  }
  if (kind === "build") return { kind, word, tiles: buildTiles(word, level, pick) };
  return { kind, word, answer: word.word, choices: readChoices(word, level, pick) };
}

export function firstSoundChoices(word: Word, level: PhonicsLevel, pick: Pick): string[] {
  const answer = word.parts[0];
  const alike = new Set(SAME_SOUND.find((group) => group.includes(answer)) ?? []);
  // "s" is not a fair wrong answer for ship: the word does start with that letter.
  const pool = unique(WORDS[level].map((entry) => entry.parts[0])).filter(
    (sound) => sound !== answer && !alike.has(sound) && !word.word.startsWith(sound),
  );
  return shuffle([answer, ...draw(pool, PHONICS_LEVELS[level].choices - 1, pick)], pick);
}

export function gapIndex(word: Word): number {
  return word.parts.findIndex((part) => VOWEL.test(part));
}

export function gapChoices(word: Word, level: PhonicsLevel, pick: Pick): string[] {
  const answer = word.parts[gapIndex(word)];
  const pool = unique(WORDS[level].map((entry) => entry.parts[gapIndex(entry)])).filter((sound) => sound !== answer);
  return shuffle([answer, ...draw(pool, PHONICS_LEVELS[level].choices - 1, pick)], pick);
}

export function buildTiles(word: Word, level: PhonicsLevel, pick: Pick): string[] {
  const own = new Set(word.parts);
  const spares = unique(WORDS[level].flatMap((entry) => entry.parts)).filter((part) => !own.has(part));
  const tiles = shuffle([...word.parts, ...draw(spares, PHONICS_LEVELS[level].extraTiles, pick)], pick);
  // A tray already in spelling order gives the word away, so turn it by one tile.
  const inOrder = word.parts.every((part, index) => tiles[index] === part);
  return inOrder ? [...tiles.slice(1), tiles[0]] : tiles;
}

// Wrong pictures come from the words that look most like the answer, so the child reads every letter.
export function readChoices(word: Word, level: PhonicsLevel, pick: Pick): Word[] {
  const need = PHONICS_LEVELS[level].choices - 1;
  const byDistance = new Map<number, Word[]>();
  for (const entry of WORDS[level]) {
    if (entry.word === word.word) continue;
    const distance = editDistance(entry.word, word.word);
    byDistance.set(distance, [...(byDistance.get(distance) ?? []), entry]);
  }
  const picked: Word[] = [];
  for (const distance of [...byDistance.keys()].sort((a, b) => a - b)) {
    picked.push(...draw(byDistance.get(distance) ?? [], need - picked.length, pick));
    if (picked.length === need) break;
  }
  return shuffle([word, ...picked], pick);
}

export type Build = { placed: number[]; slipped: boolean; wrong: number | null };

export const EMPTY_BUILD: Build = { placed: [], slipped: false, wrong: null };

// A wrong tile stays in the tray and marks the word as a slip; the child still finishes the word.
export function placeTile(build: Build, question: BuildQuestion, tile: number): Build {
  const want = question.word.parts[build.placed.length];
  if (want === undefined || build.placed.includes(tile)) return build;
  if (question.tiles[tile] === want) return { placed: [...build.placed, tile], slipped: build.slipped, wrong: null };
  return { placed: build.placed, slipped: true, wrong: tile };
}

export function isBuilt(build: Build, question: BuildQuestion): boolean {
  return build.placed.length === question.word.parts.length;
}

export function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const swap = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + swap);
    }
    previous = current;
  }
  return previous[b.length];
}

function unique(items: readonly string[]): string[] {
  return [...new Set(items)];
}

function draw<T>(items: readonly T[], count: number, pick: Pick): T[] {
  const left = [...items];
  const picked: T[] = [];
  while (picked.length < count && left.length > 0) {
    picked.push(left.splice(pick(left.length), 1)[0]);
  }
  return picked;
}

function shuffle<T>(items: readonly T[], pick: Pick): T[] {
  return draw(items, items.length, pick);
}
