export const BAND_COUNT = 5;

export function bandOf(index: number, poolSize: number): number {
  const size = Math.ceil(poolSize / BAND_COUNT);
  return Math.min(BAND_COUNT - 1, Math.floor(index / size));
}

export function nextBand(band: number, correct: boolean): number {
  if (correct) return Math.min(BAND_COUNT - 1, band + 1);
  return Math.max(0, band - 1);
}

export function pickFlag<T extends { code: string }>(
  pool: readonly T[],
  used: ReadonlySet<string>,
  band: number,
  pickIndex: (length: number) => number,
): T {
  const unused = pool
    .map((flag, index) => ({ flag, band: bandOf(index, pool.length) }))
    .filter((row) => !used.has(row.flag.code));
  if (unused.length === 0) throw new Error("No flags left in the pool");
  const exact = unused.filter((row) => row.band === band);
  const options = exact.length > 0 ? exact : nearestBand(unused, band);
  return options[pickIndex(options.length)].flag;
}

function nearestBand<T>(rows: { flag: T; band: number }[], band: number): { flag: T; band: number }[] {
  let best = Number.POSITIVE_INFINITY;
  let chosen: { flag: T; band: number }[] = [];
  for (const row of rows) {
    const distance = Math.abs(row.band - band);
    if (distance < best) {
      best = distance;
      chosen = [row];
    } else if (distance === best) chosen.push(row);
  }
  return chosen;
}
