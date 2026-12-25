import { describe, expect, it } from "vitest";
import { poolFor } from "../data/pools";
import { bandOf, nextBand, pickFlag } from "./round";

describe("rank ramp", () => {
  it("asks a harder band after a right answer and an easier band after a miss, without repeats", () => {
    const pool = poolFor("easy");
    const used = new Set<string>();
    let band = 0;
    const seen: string[] = [];
    const bands: number[] = [];
    for (let index = 0; index < 10; index += 1) {
      const flag = pickFlag(pool, used, band, () => 0);
      bands.push(bandOf(pool.findIndex((country) => country.code === flag.code), pool.length));
      seen.push(flag.code);
      used.add(flag.code);
      band = nextBand(band, index !== 4);
    }
    expect(new Set(seen).size).toBe(10);
    expect(bands).toEqual([0, 1, 2, 3, 4, 3, 4, 4, 4, 4]);
  });

  it("stays in the easiest band after a miss and the hardest band after a right answer", () => {
    expect(nextBand(0, false)).toBe(0);
    expect(nextBand(4, true)).toBe(4);
  });
});
