import { countries, type Country } from "./countries";

export type Level = "easy" | "medium" | "hard";

export const LEVEL_ORDER: Level[] = ["easy", "medium", "hard"];

export const LEVELS: Record<
  Level,
  { label: string; ages: string; points: number; choices: number; pool: number }
> = {
  easy: { label: "Easy", ages: "5 to 6", points: 10, choices: 3, pool: 25 },
  medium: { label: "Medium", ages: "7 to 8", points: 20, choices: 4, pool: 80 },
  hard: { label: "Hard", ages: "9 to 10", points: 30, choices: 4, pool: 195 },
};

// Easy is the lowest 25 ranks and Medium the lowest 80, so a miss inside a
// larger pool can still land on an easier flag.
export function poolFor(level: Level): Country[] {
  const size = LEVELS[level].pool;
  return countries.filter((country) => country.rank <= size).sort((a, b) => a.rank - b.rank);
}

export function nextLevel(level: Level): Level | null {
  const index = LEVEL_ORDER.indexOf(level);
  return LEVEL_ORDER[index + 1] ?? null;
}
