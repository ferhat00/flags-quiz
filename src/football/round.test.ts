import { describe, expect, it } from "vitest";
import { CLUBS } from "./clubs";
import { clubPool, FOOTBALL_ORDER } from "./levels";
import { buildChoices, buildRound } from "./round";

function club(id: string) {
  const found = CLUBS.find((entry) => entry.id === id);
  if (!found) throw new Error(`${id} missing`);
  return found;
}

// Every pick a round can make, so a rule is checked for all of them, not one lucky draw.
const everyPick = Array.from({ length: 12 }, (_, offset) => (length: number) => offset % length);

// The ask: a multiple choice quiz of increasing difficulty on club shirts and badges.
describe("football round", () => {
  it("climbs: each club is less well known than the last, with badges first, then shirts, then finding the shirt", () => {
    for (const level of FOOTBALL_ORDER) {
      for (const pick of everyPick) {
        const round = buildRound(level, pick);
        expect(round.map((question) => question.kind)).toEqual([
          "badge",
          "badge",
          "badge",
          "badge",
          "shirt",
          "shirt",
          "shirt",
          "find",
          "find",
          "find",
        ]);
        const ranks = round.map((question) => question.club.rank);
        for (let index = 1; index < ranks.length; index += 1) expect(ranks[index]).toBeGreaterThan(ranks[index - 1]);
        for (const question of round) expect(question.choices).toContain(question.club);
      }
    }
  });

  it("starts every level among the four best-known clubs, and only Hard reaches the last five", () => {
    for (const pick of everyPick) {
      for (const level of FOOTBALL_ORDER) expect(buildRound(level, pick)[0].club.rank).toBeLessThanOrEqual(4);
      expect(buildRound("easy", pick)[9].club.rank).toBeLessThanOrEqual(20);
      expect(buildRound("medium", pick)[9].club.rank).toBeLessThanOrEqual(34);
      expect(buildRound("hard", pick)[9].club.rank).toBeGreaterThanOrEqual(44);
    }
  });

  it("offers 3 choices on Easy, none sharing a shirt colour with Juventus, and 4 on Medium and Hard", () => {
    const juventus = club("juventus");
    for (const pick of everyPick) {
      const easy = buildChoices(juventus, "easy", clubPool("easy"), pick);
      expect(easy).toHaveLength(3);
      for (const other of easy.filter((entry) => entry !== juventus)) {
        expect(other.kit.colours, other.id).not.toContain("black");
        expect(other.kit.colours, other.id).not.toContain("white");
      }
      expect(buildChoices(juventus, "medium", clubPool("medium"), pick)).toHaveLength(4);
      expect(buildChoices(juventus, "hard", clubPool("hard"), pick)).toHaveLength(4);
    }
  });

  it("puts look-alike shirts beside each other on Hard, but never two drawn the same", () => {
    const juventus = club("juventus");
    for (const pick of everyPick) {
      const hard = buildChoices(juventus, "hard", clubPool("hard"), pick);
      for (const other of hard.filter((entry) => entry !== juventus)) {
        expect(other.kit.colours.some((colour) => colour === "black" || colour === "white"), other.id).toBe(true);
      }
      // Newcastle and Beşiktaş both wear black and white stripes with black shorts.
      const ids = hard.map((entry) => entry.id);
      expect(ids.includes("newcastle") && ids.includes("besiktas")).toBe(false);
      // Manchester United and Benfica both wear a red shirt with white shorts.
      const united = buildChoices(club("man-utd"), "hard", clubPool("hard"), pick).map((entry) => entry.id);
      expect(united).not.toContain("benfica");
    }
  });
});
