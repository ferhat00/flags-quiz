import { describe, expect, it } from "vitest";
import { gapIndex } from "./round";
import { WORDS } from "./words";

// The ask: phonics with "3 letter, 4 letter, and then 5 letters" words.
describe("phonics words", () => {
  it("keeps 3, 4 and 5 letter words in their own levels, spelled by their sounds", () => {
    const lengths = { three: 3, four: 4, five: 5 } as const;
    const seen = new Set<string>();
    for (const level of ["three", "four", "five"] as const) {
      // Ten words a round with no repeats.
      expect(WORDS[level].length, level).toBeGreaterThanOrEqual(10);
      for (const entry of WORDS[level]) {
        expect(entry.word, entry.word).toMatch(/^[a-z]+$/);
        expect(entry.word.length, entry.word).toBe(lengths[level]);
        expect(entry.parts.join(""), entry.word).toBe(entry.word);
        expect(seen.has(entry.word), entry.word).toBe(false);
        seen.add(entry.word);
      }
    }
  });

  it("gives every word its own picture and a vowel sound to hide", () => {
    const pictures = new Set<string>();
    for (const level of ["three", "four", "five"] as const) {
      for (const entry of WORDS[level]) {
        expect(pictures.has(entry.picture), `${entry.word} ${entry.picture}`).toBe(false);
        pictures.add(entry.picture);
        expect(gapIndex(entry), entry.word).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
