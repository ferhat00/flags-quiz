import { describe, expect, it } from "vitest";
import { scoreAnswer } from "./points";

describe("scoreAnswer", () => {
  it("scores the accepted Medium round at 180", () => {
    // Accepted plan: 20 per Medium flag, +5 from the third right answer in a row, 0 for a miss.
    const answers = [true, true, true, true, false, true, true, true, true, false];
    let streak = 0;
    let total = 0;
    const gained: number[] = [];
    for (const correct of answers) {
      const next = scoreAnswer("medium", correct, streak);
      gained.push(next.points);
      total += next.points;
      streak = next.streak;
    }
    expect(gained).toEqual([20, 20, 25, 25, 0, 20, 20, 25, 25, 0]);
    expect(total).toBe(180);
  });

  it("uses 10 and 30 as the Easy and Hard bases, and adds 5 only from the third in a row", () => {
    expect(scoreAnswer("easy", true, 0)).toEqual({ points: 10, streak: 1 });
    expect(scoreAnswer("easy", true, 1)).toEqual({ points: 10, streak: 2 });
    expect(scoreAnswer("hard", true, 2)).toEqual({ points: 35, streak: 3 });
    expect(scoreAnswer("easy", false, 4)).toEqual({ points: 0, streak: 0 });
  });
});
