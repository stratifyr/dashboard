"use client";

import { useMemo, useState } from "react";

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { RefreshCw } from "lucide-react";

import {
  buildMonteCarlo,
  DEFAULT_SEED,
  DEFAULT_SIMULATIONS,
} from "@/lib/monte-carlo";
import { SnapShot } from "@/lib/types/backtest";
import { asINR, asPL, cn, formatLongDate, formatShortDate } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";

const P5_P95_COLOR = "#3B82F6";
const P25_P75_COLOR = "#06B6D4";
const MEDIAN_COLOR = "var(--primary)";
const PROFIT_COLOR = "#16a34a";
const LOSS_COLOR = "#dc2626";

/** Simulated paths drawn as faint backdrop lines (out of all simulations). */
const DISPLAYED_PATHS = 50;

const SIM_KEYS = Array.from({ length: DISPLAYED_PATHS }, (_, i) => `sim${i}`);

type ChartRow = {
  date: string;
  actual: number;
  median: number;
  p5: number;
  p25: number;
  p75: number;
  p95: number;
  [key: string]: number | string;
};

const chartConfig: ChartConfig = {
  actual: { label: "Actual", color: "var(--primary)" },
  median: { label: "Median", color: MEDIAN_COLOR },
  p5: { label: "5th percentile", color: P5_P95_COLOR },
  p25: { label: "25th percentile", color: P25_P75_COLOR },
  p75: { label: "75th percentile", color: P25_P75_COLOR },
  p95: { label: "95th percentile", color: P5_P95_COLOR },
};

function MonteCarloTooltip({
  active,
  payload,
  label,
  startNav,
  actualColour,
}: any) {
  if (!active || !payload?.length) return null;
  if (typeof label !== "string" && typeof label !== "number") return null;

  const point = payload[0]?.payload as ChartRow | undefined;
  if (!point) return null;

  const rows = [
    { key: "p5", label: "5th percentile", color: P5_P95_COLOR },
    { key: "p25", label: "25th percentile", color: P25_P75_COLOR },
    { key: "actual", label: "Actual", color: actualColour },
    { key: "median", label: "Median", color: MEDIAN_COLOR },
    { key: "p75", label: "75th percentile", color: P25_P75_COLOR },
    { key: "p95", label: "95th percentile", color: P5_P95_COLOR },
  ] as const;

  return (
    <div className="min-w-[230px] rounded-lg border bg-background p-3 shadow-md">
      <div className="mb-2 text-xs text-muted-foreground">
        {formatLongDate(label)}
      </div>

      <div className="flex flex-col gap-1">
        {rows.map((row) => {
          const value = Number(point[row.key]);
          if (!Number.isFinite(value)) return null;

          const plPct = (value / startNav - 1) * 100;
          const isUp = plPct >= 0;

          return (
            <div
              key={row.key}
              className="flex flex-row items-center justify-between gap-4 text-xs"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-xs"
                  style={{ backgroundColor: row.color }}
                />
                <span>{row.label}</span>
              </div>

              <div className="flex flex-row items-center gap-2 tabular-nums">
                <span>₹{asINR(Number(value.toFixed(1)))}</span>
                <span className={isUp ? "text-profit" : "text-loss"}>
                  {Math.abs(plPct).toFixed(2)}% {isUp ? " ▲" : " ▼"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function BackTestMonteCarloChart({
  snapshots,
}: {
  snapshots: SnapShot[];
}) {
  const [seed, setSeed] = useState(DEFAULT_SEED);

  const reshuffle = () => setSeed((current) => current + 1);

  const series = useMemo(
    () =>
      snapshots.map((snapshot) => ({
        date: snapshot.date,
        nav: Number(snapshot.nav),
      })),
    [snapshots],
  );

  const result = useMemo(
    () => buildMonteCarlo(series, { simulations: DEFAULT_SIMULATIONS, seed }),
    [series, seed],
  );

  const chartData = useMemo(() => {
    if (!result) return [];

    const step = result.paths.length / DISPLAYED_PATHS;
    const sampled = SIM_KEYS.map((_, i) => result.paths[Math.floor(i * step)]);

    return result.points.map((point, index) => {
      const row: ChartRow = { ...point };

      sampled.forEach((path, i) => {
        row[SIM_KEYS[i]] = Math.round(path[index] * 100) / 100;
      });

      return row;
    });
  }, [result]);

  const yDomain = useMemo<[number, number]>(() => {
    if (chartData.length === 0) return [0, 100];

    let min = Infinity;
    let max = -Infinity;

    for (const row of chartData) {
      for (const value of Object.values(row)) {
        if (typeof value !== "number" || !Number.isFinite(value)) continue;

        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    }

    if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 100];

    return [Math.floor(min - 2), Math.ceil(max + 2)];
  }, [chartData]);

  if (!result) {
    return (
      <div className="flex h-[50dvh] items-center justify-center px-6 text-center text-sm text-muted-foreground md:h-[calc(100dvh-400px)]">
        Not enough data to run a Monte Carlo simulation for this period.
      </div>
    );
  }

  const { startNav, stats } = result;
  const actualFinal = result.points[result.points.length - 1].actual;
  const actualColour = actualFinal >= startNav ? PROFIT_COLOR : LOSS_COLOR;
  const changePct = (value: number) => (value / startNav - 1) * 100;
  const pathShare = `${Math.round((DISPLAYED_PATHS / stats.simulations) * 100)}%`;

  return (
    <>
      <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 pb-2">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-x-8 text-xs">
          <Stat
            label="Loss Probability"
            value={`${(100 - stats.profitProbability * 100).toFixed(0)} %`}
            tone={stats.profitProbability >= 0.5 ? "profit" : "loss"}
          />
          <Stat
            label="P5"
            value={asPL(changePct(stats.p5Final))}
            tone={stats.p5Final >= startNav ? "profit" : "loss"}
          />
          <Stat
            label="P25"
            value={asPL(changePct(stats.p25Final))}
            tone={stats.p25Final >= startNav ? "profit" : "loss"}
          />
          <Stat
            label="Median"
            value={asPL(changePct(stats.medianFinal))}
            tone={stats.medianFinal >= startNav ? "profit" : "loss"}
          />
          <Stat
            label="P75"
            value={asPL(changePct(stats.p75Final))}
            tone={stats.p75Final >= startNav ? "profit" : "loss"}
          />
          <Stat
            label="P95"
            value={asPL(changePct(stats.p95Final))}
            tone={stats.p95Final >= startNav ? "profit" : "loss"}
          />
          <Stat
            label="Profit Probability"
            value={`${(stats.profitProbability * 100).toFixed(0)} %`}
            tone={stats.profitProbability >= 0.5 ? "profit" : "loss"}
          />
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={reshuffle}
          className="ms-auto text-muted-foreground"
          aria-label="Resimulate"
          title="Resimulate"
        >
          <RefreshCw className="size-3.5" />
        </Button>
      </div>

      <ChartContainer
        config={chartConfig}
        className="px-1 w-full h-[46dvh] md:h-[calc(100dvh-420px)]"
      >
        <LineChart data={chartData}>
          <CartesianGrid vertical={false} />

          <XAxis
            dataKey="date"
            stroke="var(--primary)"
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            minTickGap={30}
            tickFormatter={formatShortDate}
          />

          <YAxis
            stroke="var(--primary)"
            tickLine={false}
            axisLine={false}
            tickCount={10}
            domain={yDomain}
            tickFormatter={(value: number) => `₹${Math.round(value)}`}
          />

          <ChartTooltip
            content={
              <MonteCarloTooltip
                startNav={startNav}
                actualColour={actualColour}
              />
            }
          />

          <Line
            dataKey="actual"
            name="Actual"
            type="linear"
            stroke={actualColour}
            strokeWidth={2}
            dot={false}
            isAnimationActive
          />

          {SIM_KEYS.map((key) => (
            <Line
              key={key}
              dataKey={key}
              stroke="var(--primary)"
              strokeOpacity={0.1}
              strokeWidth={1}
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
          ))}

          <Line
            dataKey="p5"
            name="5th percentile"
            stroke={P5_P95_COLOR}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />

          <Line
            dataKey="p95"
            name="95th percentile"
            stroke={P5_P95_COLOR}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />

          <Line
            dataKey="p25"
            name="25th percentile"
            stroke={P25_P75_COLOR}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />

          <Line
            dataKey="p75"
            name="75th percentile"
            stroke={P25_P75_COLOR}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />

          <Line
            dataKey="median"
            name="Median"
            stroke={MEDIAN_COLOR}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ChartContainer>

      <div className="flex flex-row flex-wrap justify-center gap-x-8 gap-y-2 px-10 items-center text-xs w-full pt-3">
        <LegendItem color={actualColour} label="Actual" />
        <LegendItem color={MEDIAN_COLOR} label="Median" />
        <LegendItem color={P25_P75_COLOR} label="25th / 75th" />
        <LegendItem color={P5_P95_COLOR} label="5th / 95th" />
        <LegendItem
          color="var(--primary)"
          label={`Simulated paths (${pathShare})`}
          muted
        />
      </div>
    </>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "profit" | "loss";
}) {
  return (
    <div className="flex flex-row gap-2 items-center justify-center">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn(tone === "profit" ? "text-profit" : "text-loss")}>
        {value}
      </span>
    </div>
  );
}

function LegendItem({
  color,
  label,
  muted,
}: {
  color: string;
  label: string;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={cn("h-2 w-4 rounded-xs opacity-75", muted && "opacity-20")}
        style={{ backgroundColor: color }}
      />
      <span>{label}</span>
    </div>
  );
}
