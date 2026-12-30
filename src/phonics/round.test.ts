import { describe, expect, it } from "vitest";
import {
  buildRound,
  EMPTY_BUILD,
  firstSoundChoices,
  isBuilt,
  makeQuestion,
  placeTile,
  readChoices,
  type BuildQuestion,
} from "./round";
import { WORDS, type PhonicsLevel } from "./words";

function word(level: PhonicsLevel, text: string) {
  const found = WORDS[level].find((entry) => entry.word === text);
  if (!found) throw new Error(`${text} missing from ${level}`);
  return found;
}

// Every pick a round can make, so a rule is checked for all of them, not one lucky draw.
const everyPick = Array.from({ length: 12 }, (_, offset) => (length: number) => offset % length);

// The ask: games that get harder from 3 to 4 to 5 letters.
describe("phonics round", () => {
  it("asks ten different words, climbing from first sound to reading alone", () => {
    const round = buildRound("three", () => 0);
    expect(round.map((question) => question.kind)).toEqual([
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
    ]);
    expect(new Set(round.map((question) => question.word.word)).size).toBe(10);
  });

  it("offers more choices and more spare tiles as the words get longer", () => {
    expect(firstSoundChoices(word("three", "cat"), "three", () => 0)).toHaveLength(3);
    expect(firstSoundChoices(word("four", "frog"), "four", () => 0)).toHaveLength(4);
    expect(readChoices(word("five", "train"), "five", () => 0)).toHaveLength(4);
    const tiles = (level: PhonicsLevel, text: string) =>
      (makeQuestion("build", word(level, text), level, () => 0) as BuildQuestion).tiles;
    expect(tiles("three", "cat")).toHaveLength(3);
    expect(tiles("four", "frog")).toHaveLength(5);
    // t, r, ai, n and two spares.
    expect(tiles("five", "train")).toHaveLength(6);
  });

  it("hides the vowel sound, which may be a team like ai or ee", () => {
    const gap = (level: PhonicsLevel, text: string) => makeQuestion("gap", word(level, text), level, () => 0);
    expect(gap("three", "cat")).toMatchObject({ gap: 1, answer: "a" });
    expect(gap("five", "train")).toMatchObject({ gap: 2, answer: "ai" });
    expect(gap("five", "sheep")).toMatchObject({ gap: 1, answer: "ee" });
  });

  it("never offers a first sound that is also right, like s for ship or c for kite", () => {
    for (const pick of everyPick) {
      const ship = firstSoundChoices(word("four", "ship"), "four", pick);
      expect(ship).toContain("sh");
      expect(ship).not.toContain("s");
      const kite = firstSoundChoices(word("four", "kite"), "four", pick);
      expect(kite).toContain("k");
      expect(kite).not.toContain("c");
    }
  });

  it("reads against the closest-looking words, such as horse and mouse for house", () => {
    for (const pick of everyPick) {
      const house = readChoices(word("five", "house"), "five", pick).map((entry) => entry.word);
      expect(house).toContain("house");
      expect(house).toContain("horse");
      expect(house).toContain("mouse");
      const cat = readChoices(word("three", "cat"), "three", pick).map((entry) => entry.word);
      expect(cat.filter((entry) => entry !== "cat").every((entry) => ["bat", "rat", "hat", "cap"].includes(entry))).toBe(
        true,
      );
    }
  });

  it("keeps a wrong tile in the tray, marks a slip and still lets the word be finished", () => {
    const question: BuildQuestion = { kind: "build", word: word("four", "frog"), tiles: ["o", "g", "f", "x", "r"] };
    const slip = placeTile(EMPTY_BUILD, question, 3);
    expect(slip).toEqual({ placed: [], slipped: true, wrong: 3 });
    let build = slip;
    for (const tile of [2, 4, 0, 1]) build = placeTile(build, question, tile);
    expect(build).toEqual({ placed: [2, 4, 0, 1], slipped: true, wrong: null });
    expect(isBuilt(build, question)).toBe(true);

    let clean = EMPTY_BUILD;
    for (const tile of [2, 4, 0]) clean = placeTile(clean, question, tile);
    expect(isBuilt(clean, question)).toBe(false);
    clean = placeTile(clean, question, 1);
    expect(clean.slipped).toBe(false);
    expect(isBuilt(clean, question)).toBe(true);
  });
});
