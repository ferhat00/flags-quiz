import { describe, expect, it } from "vitest";
import { poolFor } from "../data/pools";
import { buildChoices, lookalikesFor } from "./choices";

describe("choices", () => {
  it("offers 3 Easy names and 4 Medium names, leaving listed lookalikes out of Easy when it can", () => {
    const easy = poolFor("easy");
    const japan = easy.find((country) => country.code === "JP");
    if (!japan) throw new Error("Japan missing from Easy");
    // South Korea is index 16 once Japan is removed. Returning 16 selects it unless the lookalike ban removes it first.
    const pickSouthKorea = (length: number) => (length > 16 ? 16 : 0);
    const easyChoices = buildChoices(japan, "easy", easy, pickSouthKorea);
    expect(easyChoices).toHaveLength(3);
    expect(easyChoices.some((country) => country.code === "JP")).toBe(true);
    expect(easyChoices.some((country) => country.code === "KR")).toBe(false);
    const pals = new Set(lookalikesFor("JP"));
    expect(easyChoices.filter((country) => country.code !== "JP").every((country) => !pals.has(country.code))).toBe(true);
    expect(buildChoices(poolFor("medium")[0], "medium", poolFor("medium"), () => 0)).toHaveLength(4);
  });

  it("offers Romania with Chad, Andorra and Moldova on Hard", () => {
    const romania = poolFor("hard").find((country) => country.code === "RO");
    if (!romania) throw new Error("Romania missing");
    const names = buildChoices(romania, "hard", poolFor("hard"), () => 0)
      .filter((country) => country.code !== "RO")
      .map((country) => country.name)
      .sort();
    expect(names).toEqual(["Andorra", "Chad", "Moldova"]);
  });
});
