import { countries, type Country } from "../data/countries";
import { lookalikeGroups, lookalikeOverrides } from "../data/lookalikes";
import { LEVELS, type Level } from "../data/pools";

const byCode = new Map(countries.map((country) => [country.code, country]));

export function lookalikesFor(code: string): string[] {
  const override = lookalikeOverrides[code];
  if (override) return [...override];
  const group = lookalikeGroups.find((entry) => entry.includes(code));
  if (!group) return [];
  return group.filter((entry) => entry !== code);
}

export function buildChoices(
  flag: Country,
  level: Level,
  pool: readonly Country[],
  pickIndex: (length: number) => number,
): Country[] {
  const need = LEVELS[level].choices - 1;
  const others = pool.filter((country) => country.code !== flag.code);
  const lookalikes = lookalikesFor(flag.code)
    .map((code) => byCode.get(code))
    .filter((country): country is Country => country !== undefined);
  let source: Country[];
  if (level === "hard") {
    source = lookalikes;
  } else {
    const banned = new Set(lookalikes.map((country) => country.code));
    const kinder = others.filter((country) => !banned.has(country.code));
    source = kinder.length >= need ? kinder : others;
  }
  const distractors = draw(source, need, pickIndex);
  if (distractors.length < need) {
    const have = new Set([flag.code, ...distractors.map((country) => country.code)]);
    distractors.push(...draw(others.filter((country) => !have.has(country.code)), need - distractors.length, pickIndex));
  }
  return shuffle([flag, ...distractors], pickIndex);
}

function draw<T>(items: readonly T[], count: number, pickIndex: (length: number) => number): T[] {
  const left = [...items];
  const picked: T[] = [];
  while (picked.length < count && left.length > 0) {
    picked.push(left.splice(pickIndex(left.length), 1)[0]);
  }
  return picked;
}

function shuffle<T>(items: readonly T[], pickIndex: (length: number) => number): T[] {
  return draw(items, items.length, pickIndex);
}
