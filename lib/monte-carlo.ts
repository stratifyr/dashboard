/**
 * Monte Carlo simulation for a backtest equity curve.
 *
 * The realised snapshot-to-snapshot returns are resampled with replacement
 * (i.i.d. bootstrap) to build alternative paths that keep the same return
 * distribution while varying both the ordering and the mix of returns. This
 * produces a distribution of possible outcomes instead of a single path.
 */

export type MonteCarloSeriesPoint = {
  date: string;
  nav: number;
};

export type MonteCarloPoint = {
  date: string;
  actual: number;
  median: number;
  p5: number;
  p25: number;
  p75: number;
  p95: number;
};

export type MonteCarloStats = {
  simulations: number;
  medianFinal: number;
  p5Final: number;
  p25Final: number;
  p75Final: number;
  p95Final: number;
  bestFinal: number;
  worstFinal: number;
  /** Share of simulations that end above the starting NAV (0..1). */
  profitProbability: number;
};

export type MonteCarloResult = {
  startNav: number;
  points: MonteCarloPoint[];
  /** Raw simulated NAV paths, aligned with `points` (one per simulation). */
  paths: Float64Array[];
  stats: MonteCarloStats;
};

export const DEFAULT_SIMULATIONS = 500;
export const DEFAULT_SEED = 30240101;

/** Small deterministic PRNG so a given seed always produces the same fan. */
function mulberry32(seed: number) {
  let state = seed >>> 0;

  return function random() {
    state = (state + 0x6d2b79f5) >>> 0;

    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Linear-interpolated percentile. `sorted` must be ascending. */
function percentile(sorted: Float64Array, p: number): number {
  if (sorted.length === 0) return 0;

  const index = (sorted.length - 1) * p;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);

  if (lower === upper) return sorted[lower];

  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function simulatePath(
  startNav: number,
  steps: number,
  nextReturn: () => number,
): Float64Array {
  const path = new Float64Array(steps);
  path[0] = startNav;

  let value = startNav;

  for (let step = 1; step < steps; step++) {
    value *= 1 + nextReturn();
    path[step] = value;
  }

  return path;
}

export function buildMonteCarlo(
  series: MonteCarloSeriesPoint[],
  {
    simulations = DEFAULT_SIMULATIONS,
    seed = DEFAULT_SEED,
  }: { simulations?: number; seed?: number } = {},
): MonteCarloResult | null {
  if (series.length < 3) return null;

  const startNav = series[0].nav;
  if (!Number.isFinite(startNav) || startNav <= 0) return null;

  const returns: number[] = [];

  for (let i = 1; i < series.length; i++) {
    const prev = series[i - 1].nav;
    const curr = series[i].nav;

    if (
      !Number.isFinite(prev) ||
      !Number.isFinite(curr) ||
      prev <= 0 ||
      curr <= 0
    ) {
      return null;
    }

    returns.push(curr / prev - 1);
  }

  if (returns.length === 0) return null;

  const simCount = Math.max(1, Math.floor(simulations));
  const random = mulberry32(seed);
  const paths: Float64Array[] = new Array(simCount);

  for (let s = 0; s < simCount; s++) {
    paths[s] = simulatePath(
      startNav,
      series.length,
      () => returns[Math.floor(random() * returns.length)],
    );
  }

  const scratch = new Float64Array(simCount);
  const points: MonteCarloPoint[] = [];

  for (let step = 0; step < series.length; step++) {
    for (let s = 0; s < simCount; s++) {
      scratch[s] = paths[s][step];
    }
    scratch.sort();

    const p5 = percentile(scratch, 0.05);
    const p25 = percentile(scratch, 0.25);
    const median = percentile(scratch, 0.5);
    const p75 = percentile(scratch, 0.75);
    const p95 = percentile(scratch, 0.95);

    points.push({
      date: series[step].date,
      actual: round2(series[step].nav),
      median: round2(median),
      p5: round2(p5),
      p25: round2(p25),
      p75: round2(p75),
      p95: round2(p95),
    });
  }

  const finals = new Float64Array(simCount);
  let winners = 0;

  for (let s = 0; s < simCount; s++) {
    const final = paths[s][series.length - 1];
    finals[s] = final;

    if (final > startNav) winners++;
  }
  finals.sort();

  return {
    startNav,
    points,
    paths,
    stats: {
      simulations: simCount,
      medianFinal: round2(percentile(finals, 0.5)),
      p5Final: round2(percentile(finals, 0.05)),
      p25Final: round2(percentile(finals, 0.25)),
      p75Final: round2(percentile(finals, 0.75)),
      p95Final: round2(percentile(finals, 0.95)),
      bestFinal: round2(finals[finals.length - 1]),
      worstFinal: round2(finals[0]),
      profitProbability: winners / simCount,
    },
  };
}
