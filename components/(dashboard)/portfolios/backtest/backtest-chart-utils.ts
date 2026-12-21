import type { SnapShot } from "@/lib/types/backtest";

export type ChartPoint = {
  date: string;
  portfolio: number;
  benchmarks: Record<string, number>;
  benchmarkValues: Record<string, number>;
};

export const BENCHMARK_COLOR_MAP: Record<string, string> = {
  "Nifty 50": "#3B82F6",
  "Nifty Next 50": "#EC4899",
  "Nifty Midcap 150": "#F59E0B",
  "Nifty Small Cap 250": "#8B5CF6",
  "Nifty 500": "#06B6D4",
  "Nasdaq 100": "#3B82F6",
};

export type NameMap = Record<string, string>;

export function buildNavData(snapshots: SnapShot[]): ChartPoint[] {
  return snapshots.map((s) => {
    const benchmarks: Record<string, number> = {};
    const benchmarkValues: Record<string, number> = {};

    s.benchMarks?.forEach((b) => {
      benchmarks[b.name] = Number(b.nav);
      benchmarkValues[b.name] = Number(b.value);
    });

    return {
      date: s.date,
      portfolio: Number(s.nav),
      benchmarks,
      benchmarkValues,
    };
  });
}

export function niceScale(min: number, max: number, tickCount = 8) {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) {
    return { domain: [0, 1] as [number, number], ticks: [0, 1] };
  }

  const step = niceStep(max - min, tickCount);
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(max / step) * step;

  return {
    domain: [start, end] as [number, number],
    ticks: ticksFrom(start, end, step),
  };
}

export function niceTicksWithin(min: number, max: number, tickCount = 8) {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max) {
    return [min];
  }

  const step = niceStep(max - min, tickCount);
  const start = Math.ceil(min / step) * step;
  const end = Math.floor(max / step) * step;

  return ticksFrom(start, end, step);
}

function niceStep(span: number, tickCount = 8) {
  const rawStep = span / Math.max(tickCount - 1, 1);
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));

  return (
    [1, 2, 2.5, 5, 10]
      .map((multiple) => multiple * magnitude)
      .find((candidate) => candidate >= rawStep) ?? 10 * magnitude
  );
}

function ticksFrom(start: number, end: number, step: number) {
  const ticks: number[] = [];

  for (let tick = start; tick <= end + step / 2; tick += step) {
    ticks.push(Number(tick.toFixed(10)));
  }

  return ticks;
}
