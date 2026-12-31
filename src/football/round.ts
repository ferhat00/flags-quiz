import type { Club, Colour, Kit } from "./clubs";
import { clubPool, FOOTBALL_LEVELS, type FootballLevel } from "./levels";

export type QuestionKind = "badge" | "shirt" | "find";

// Badges carry letters and an emblem, so they come first. A shirt has only its
// colours. Finding the shirt for a named club means telling look-alikes apart.
export const ROUND_KINDS: QuestionKind[] = [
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
];

export type Question = { kind: QuestionKind; club: Club; choices: Club[] };

type Pick = (length: number) => number;

export function buildRound(level: FootballLevel, pick: Pick): Question[] {
  const pool = clubPool(level);
  return ROUND_KINDS.map((kind, index) => {
    // The pool is in rank order and cut into one slice per question, so each
    // club is less well known than the one before it.
    const start = Math.floor((index * pool.length) / ROUND_KINDS.length);
    const end = Math.floor(((index + 1) * pool.length) / ROUND_KINDS.length);
    const slice = pool.slice(start, end);
    const club = slice[pick(slice.length)];
    return { kind, club, choices: buildChoices(club, level, pool, pick) };
  });
}

// Two clubs drawn with the same shirt and shorts would make a shirt question
// impossible to answer, so they never appear side by side.
export function sameShirt(a: Kit, b: Kit): boolean {
  return shirtKey(a) === shirtKey(b);
}

function shirtKey(kit: Kit): string {
  // Stripes and hoops alternate, so their colour order does not change the look.
  const alternating = kit.pattern === "stripes" || kit.pattern === "hoops";
  const colours = alternating ? [...kit.colours].sort() : kit.colours;
  return [kit.pattern, colours.join("+"), kit.shorts, kit.edge ?? ""].join("/");
}

function sharesColour(a: Club, b: Club): boolean {
  const mine = new Set<Colour>(a.kit.colours);
  return b.kit.colours.some((colour) => mine.has(colour));
}

export function buildChoices(club: Club, level: FootballLevel, pool: readonly Club[], pick: Pick): Club[] {
  const need = FOOTBALL_LEVELS[level].choices - 1;
  const others = pool.filter((entry) => entry.id !== club.id && !sameShirt(entry.kit, club.kit));
  // Easy keeps every shirt in a different colour. Hard looks for the answer's own colours first.
  const tiers =
    level === "easy"
      ? [others.filter((entry) => !sharesColour(entry, club)), others]
      : level === "hard"
        ? [others.filter((entry) => sharesColour(entry, club)), others]
        : [others];
  const chosen: Club[] = [];
  for (const [index, tier] of tiers.entries()) {
    const strict = level === "easy" && index === 0;
    while (chosen.length < need) {
      const open = tier.filter(
        (entry) =>
          !chosen.includes(entry) &&
          !chosen.some((taken) => sameShirt(taken.kit, entry.kit) || (strict && sharesColour(taken, entry))),
      );
      if (open.length === 0) break;
      chosen.push(open[pick(open.length)]);
    }
  }
  return shuffle([club, ...chosen], pick);
}

function shuffle<T>(items: readonly T[], pick: Pick): T[] {
  const left = [...items];
  const out: T[] = [];
  while (left.length > 0) out.push(left.splice(pick(left.length), 1)[0]);
  return out;
}
