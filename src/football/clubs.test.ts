import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CLUBS } from "./clubs";
import { clubPool } from "./levels";
import wikipedia from "./wikipedia.json";

// The ask: a quiz on the shirts and badges of European clubs, getting harder as it goes.
describe("club data", () => {
  it("ships 48 clubs ranked 1 to 48, each with a bundled country flag, reached 20, 34 and 48 at a time", () => {
    expect(CLUBS).toHaveLength(48);
    expect(new Set(CLUBS.map((club) => club.id)).size).toBe(48);
    expect(new Set(CLUBS.map((club) => club.name)).size).toBe(48);
    expect(new Set(CLUBS.map((club) => club.rank)).size).toBe(48);
    expect(Math.min(...CLUBS.map((club) => club.rank))).toBe(1);
    expect(Math.max(...CLUBS.map((club) => club.rank))).toBe(48);
    for (const club of CLUBS) {
      expect(existsSync(`node_modules/flag-icons/flags/4x3/${club.country}.svg`), club.id).toBe(true);
      expect(club.badge.letters.length, club.id).toBeGreaterThan(0);
    }
    expect(clubPool("easy")).toHaveLength(20);
    expect(clubPool("medium")).toHaveLength(34);
    expect(clubPool("hard")).toHaveLength(48);
  });

  // The ask: official badges, pulled from Wikipedia.
  it("names one Wikipedia article for each club's official badge, and no article for a club the game lacks", () => {
    expect(Object.keys(wikipedia).sort()).toEqual(CLUBS.map((club) => club.id).sort());
    expect(new Set(Object.values(wikipedia)).size).toBe(48);
  });
});
