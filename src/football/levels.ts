import { CLUBS, type Club } from "./clubs";

export type FootballLevel = "easy" | "medium" | "hard";

export const FOOTBALL_ORDER: FootballLevel[] = ["easy", "medium", "hard"];

// pool is how many of the best-known clubs a level reaches.
export const FOOTBALL_LEVELS: Record<
  FootballLevel,
  { label: string; ages: string; pool: number; points: number; choices: number }
> = {
  easy: { label: "Easy", ages: "5 to 6", pool: 20, points: 10, choices: 3 },
  medium: { label: "Medium", ages: "7 to 8", pool: 34, points: 20, choices: 4 },
  hard: { label: "Hard", ages: "9 to 10", pool: 48, points: 30, choices: 4 },
};

export function clubPool(level: FootballLevel): Club[] {
  const size = FOOTBALL_LEVELS[level].pool;
  return CLUBS.filter((club) => club.rank <= size).sort((a, b) => a.rank - b.rank);
}

export function nextFootballLevel(level: FootballLevel): FootballLevel | null {
  const index = FOOTBALL_ORDER.indexOf(level);
  return FOOTBALL_ORDER[index + 1] ?? null;
}
