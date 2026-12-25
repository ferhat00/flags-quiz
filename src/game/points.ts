import { LEVELS, type Level } from "../data/pools";

export function scoreAnswer(
  level: Level,
  correct: boolean,
  streak: number,
): { points: number; streak: number } {
  if (!correct) return { points: 0, streak: 0 };
  const nextStreak = streak + 1;
  const bonus = nextStreak >= 3 ? 5 : 0;
  return { points: LEVELS[level].points + bonus, streak: nextStreak };
}
