import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lookalikesFor } from "../game/choices";
import { countries } from "./countries";
import { LEVELS } from "./pools";

describe("country data", () => {
  it("ships 195 named countries, each with a bundled flag file", () => {
    expect(countries).toHaveLength(195);
    expect(new Set(countries.map((country) => country.code)).size).toBe(195);
    expect(new Set(countries.map((country) => country.rank)).size).toBe(195);
    expect(Math.min(...countries.map((country) => country.rank))).toBe(1);
    expect(Math.max(...countries.map((country) => country.rank))).toBe(195);
    for (const country of countries) {
      expect(country.name.length).toBeGreaterThan(0);
      const file = `node_modules/flag-icons/flags/4x3/${country.code.toLowerCase()}.svg`;
      expect(existsSync(file), country.code).toBe(true);
    }
    expect(countries.filter((country) => country.rank <= LEVELS.easy.pool)).toHaveLength(25);
    expect(countries.filter((country) => country.rank <= LEVELS.medium.pool)).toHaveLength(80);
    expect(countries.filter((country) => country.rank <= LEVELS.hard.pool)).toHaveLength(195);
  });

  it("gives every country at least three other countries as lookalikes", () => {
    for (const country of countries) {
      const pals = lookalikesFor(country.code);
      expect(pals.length, country.code).toBeGreaterThanOrEqual(3);
      expect(new Set(pals).size).toBe(pals.length);
      for (const pal of pals) {
        expect(pal).not.toBe(country.code);
        expect(countries.some((entry) => entry.code === pal), pal).toBe(true);
      }
    }
  });
});
