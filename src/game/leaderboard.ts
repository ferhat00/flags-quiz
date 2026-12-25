import type { Level } from "../data/pools";

export type ScoreRow = {
  id: string;
  name: string;
  animalId: string;
  level: Level;
  score: number;
  at: string;
};

export function placeScore(rows: readonly ScoreRow[], next: ScoreRow): ScoreRow[] {
  return [...rows, next]
    .sort((a, b) => b.score - a.score || (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
    .slice(0, 10);
}

export function formatScoreDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}
