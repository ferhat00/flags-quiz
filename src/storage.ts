import type { FootballLevel } from "./football/levels";
import type { ScoreRow } from "./game/leaderboard";
import type { StickerBook } from "./phonics/stickers";
import type { PhonicsLevel } from "./phonics/words";

export type Animal = { id: string; emoji: string; label: string };

export const ANIMALS: Animal[] = [
  { id: "fox", emoji: "🦊", label: "Fox" },
  { id: "panda", emoji: "🐼", label: "Panda" },
  { id: "frog", emoji: "🐸", label: "Frog" },
  { id: "lion", emoji: "🦁", label: "Lion" },
  { id: "penguin", emoji: "🐧", label: "Penguin" },
  { id: "koala", emoji: "🐨", label: "Koala" },
  { id: "tiger", emoji: "🐯", label: "Tiger" },
  { id: "rabbit", emoji: "🐰", label: "Rabbit" },
];

export type Player = { id: string; name: string; animalId: string };

export type Settings = { sound: boolean; voice: boolean; music: boolean };

const PLAYERS_KEY = "flags-quiz-players";
const SCORES_KEY = "flags-quiz-scores";
const SETTINGS_KEY = "flags-quiz-settings";
const PHONICS_SCORES_KEY = "flags-quiz-phonics-scores";
const STICKERS_KEY = "flags-quiz-phonics-stickers";
const FOOTBALL_SCORES_KEY = "flags-quiz-football-scores";

export const MAX_PLAYERS = 8;
export const MAX_NAME_LENGTH = 12;

export function animalFor(id: string): Animal {
  return ANIMALS.find((animal) => animal.id === id) ?? ANIMALS[0];
}

export function addPlayer(players: readonly Player[], rawName: string): { players: Player[]; error?: string } {
  const name = [...rawName.trim()].slice(0, MAX_NAME_LENGTH).join("");
  if (!name) return { players: [...players], error: "Type a name." };
  if (players.length >= MAX_PLAYERS) return { players: [...players], error: `${MAX_PLAYERS} players already.` };
  if (players.some((player) => player.name.toLowerCase() === name.toLowerCase())) {
    return { players: [...players], error: "That name is already playing." };
  }
  const used = new Set(players.map((player) => player.animalId));
  const animal = ANIMALS.find((entry) => !used.has(entry.id)) ?? ANIMALS[0];
  return {
    players: [...players, { id: crypto.randomUUID(), name, animalId: animal.id }],
  };
}

export function loadPlayers(): Player[] {
  return readJson(PLAYERS_KEY, []);
}

export function savePlayers(players: readonly Player[]): void {
  writeJson(PLAYERS_KEY, players);
}

export function loadScores(): ScoreRow[] {
  return readJson(SCORES_KEY, []);
}

export function saveScores(scores: readonly ScoreRow[]): void {
  writeJson(SCORES_KEY, scores);
}

export function loadPhonicsScores(): ScoreRow<PhonicsLevel>[] {
  return readJson(PHONICS_SCORES_KEY, []);
}

export function savePhonicsScores(scores: readonly ScoreRow<PhonicsLevel>[]): void {
  writeJson(PHONICS_SCORES_KEY, scores);
}

export function loadFootballScores(): ScoreRow<FootballLevel>[] {
  return readJson(FOOTBALL_SCORES_KEY, []);
}

export function saveFootballScores(scores: readonly ScoreRow<FootballLevel>[]): void {
  writeJson(FOOTBALL_SCORES_KEY, scores);
}

export function loadStickers(): StickerBook {
  return readJson(STICKERS_KEY, {});
}

export function saveStickers(book: StickerBook): void {
  writeJson(STICKERS_KEY, book);
}

export function loadSettings(): Settings {
  const saved = readJson<Partial<Settings>>(SETTINGS_KEY, {});
  const sound = saved.sound ?? true;
  // Music came after Sound, so a browser that turned Sound off before then keeps the music off too.
  return { sound, voice: saved.voice ?? true, music: saved.music ?? sound };
}

export function saveSettings(settings: Settings): void {
  writeJson(SETTINGS_KEY, settings);
}

export function clearSavedGame(): void {
  writeJson(PLAYERS_KEY, []);
  writeJson(SCORES_KEY, []);
  writeJson(PHONICS_SCORES_KEY, []);
  writeJson(STICKERS_KEY, {});
  writeJson(FOOTBALL_SCORES_KEY, []);
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    // A blocked browser store must not stop the round.
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A blocked browser store must not stop the round.
  }
}
