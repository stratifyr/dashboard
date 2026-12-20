"use client";

import { useEffect, useMemo, useState } from "react";

import { BackTest, SnapShot } from "@/lib/types/backtest";
import { asINR, asPL, formatLongDate, formatShortDate } from "@/lib/utils";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";

import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";

type ChartPoint = {
  date: string;
  portfolio: number;
  benchmarks: Record<string, number>;
  benchmarkValues: Record<string, number>;
};

const BENCHMARK_COLOR_MAP: Record<string, string> = {
  "Nifty 50": "#3B82F6",
  "Nifty Next 50": "#EC4899",
  "Nifty Midcap 150": "#F59E0B",
  "Nifty Small Cap 250": "#8B5CF6",
  "Nifty 500": "#06B6D4",
  "Nasdaq 100": "#3B82F6",
};

type NameMap = Record<string, string>;

function buildNavData(snapshots: SnapShot[]): ChartPoint[] {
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

export function BackTestAreaChart({
  backtest,
  onRangeChange,
}: {
  backtest: BackTest;
  onRangeChange: (startDate: string, endDate: string) => void;
}) {
  const chartData = useMemo(
    () => buildNavData(backtest.snapshots),
    [backtest.snapshots],
  );

  const nameMap: NameMap = useMemo(() => {
    const map: NameMap = {};

    backtest.snapshots[0]?.benchMarks?.forEach((b) => {
      map[b.name] = b.name;
    });

    return map;
  }, [backtest.snapshots]);

  const benchmarkKeys = useMemo(
    () => Object.keys(chartData[0]?.benchmarks ?? {}),
    [chartData],
  );

  const [benchmark, setBenchmark] = useState<string | null>(
    backtest.benchMarks?.[0]?.name ?? null,
  );

  useEffect(() => {
    setBenchmark((current) =>
      current && benchmarkKeys.includes(current)
        ? current
        : (benchmarkKeys[0] ?? null),
    );
  }, [benchmarkKeys]);

  const chartConfig: ChartConfig = useMemo(() => {
    const config: ChartConfig = {
      portfolio: {
        label: "Portfolio",
        color: "var(--primary)",
      },
    };

    benchmarkKeys.forEach((key, i) => {
      config[key] = {
        label: nameMap[key] ?? key,
        color: `var(--chart-${(i % 5) + 1})`,
      };
    });

    return config;
  }, [benchmarkKeys, nameMap]);

  const portfolioStart = chartData[0]?.portfolio ?? 100;
  const portfolioEnd = chartData[chartData.length - 1]?.portfolio ?? 100;
  const isPortfolioUp = portfolioEnd >= portfolioStart;
  const portfolioColour = isPortfolioUp ? "#16a34a" : "#dc2626";

  const selectedColor = benchmark
    ? (BENCHMARK_COLOR_MAP[benchmark] ?? "var(--primary)")
    : "var(--primary)";

  const selectedBenchmark = backtest.benchMarks?.find(
    (b) => b.name === benchmark,
  );

  const navScale = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;

    chartData.forEach((point) => {
      const values = [point.portfolio];

      if (benchmark) values.push(point.benchmarks[benchmark]);

      values.forEach((value) => {
        if (!Number.isFinite(value)) return;
        min = Math.min(min, value);
        max = Math.max(max, value);
      });
    });

    return niceScale(min, max);
  }, [chartData, benchmark]);

  const benchmarkValuePerNav = useMemo(() => {
    if (!benchmark) return null;

    const point = chartData.find(
      (p) =>
        Number.isFinite(p.benchmarks[benchmark]) &&
        Number.isFinite(p.benchmarkValues[benchmark]) &&
        p.benchmarks[benchmark] !== 0,
    );

    if (!point) return null;

    return point.benchmarkValues[benchmark] / point.benchmarks[benchmark];
  }, [chartData, benchmark]);

  const benchmarkValueScale = useMemo(() => {
    if (!benchmarkValuePerNav || !Number.isFinite(benchmarkValuePerNav)) {
      return null;
    }

    const domain: [number, number] = [
      navScale.domain[0] * benchmarkValuePerNav,
      navScale.domain[1] * benchmarkValuePerNav,
    ];

    return { domain, ticks: niceTicksWithin(domain[0], domain[1]) };
  }, [navScale, benchmarkValuePerNav]);

  return (
    <Card className="w-full h-auto md:flex-1 md:min-h-0 py-4 sm:py-0 pb-2 gap-2 rounded-none border-0 shadow-none">
      <CardHeader className="grid shrink-0 grid-cols-1 md:grid-cols-3 gap-4 md:gap-0 md:items-center px-4 py-4">
        <div className="flex flex-col gap-1">
          <span className="font-semibold">Performance</span>
          <span className="text-muted-foreground text-sm">
            Portfolio NAV vs Benchmarks
          </span>
        </div>

        <div className="flex justify-center">
          <DatePickerWithRange
            startDate={backtest.startDate}
            endDate={backtest.endDate}
            onDateChange={onRangeChange}
          />
        </div>

        <div className="flex flex-col text-sm md:justify-self-end">
          <div className="flex flex-row justify-between items-center">
            <div className="flex flex-row gap-2 items-center">
              <span
                className="h-2 w-2 rounded-xs"
                style={{ backgroundColor: portfolioColour }}
              />
              <span className="text-muted-foreground">Portfolio</span>
            </div>

            <span className="font-semibold pl-4">
              {asPL(Number(backtest.pl))}
            </span>
          </div>

          {selectedBenchmark && (
            <div className="flex flex-row justify-between items-center">
              <div className="flex flex-row gap-2 items-center">
                <span
                  className="h-2 w-2 rounded-xs"
                  style={{ backgroundColor: selectedColor }}
                />
                <span className="text-muted-foreground">
                  {selectedBenchmark.name}
                </span>
              </div>

              <span className="font-semibold pl-4">
                {asPL(Number(selectedBenchmark.pl))}
              </span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col px-4 md:flex-1 md:min-h-0">
        <ChartContainer
          config={chartConfig}
          className="w-full h-[50dvh] md:h-0 md:flex-1 md:min-h-0 aspect-auto select-none [&_g[class*='recharts-zIndex-layer']]:outline-hidden"
        >
          <AreaChart
            data={chartData}
            margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
          >
            <CartesianGrid vertical={false} />

            <defs>
              <linearGradient id="portfolioUp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#16a34a" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
              </linearGradient>

              <linearGradient id="portfolioDown" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#dc2626" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#dc2626" stopOpacity={0} />
              </linearGradient>

              {benchmark && (
                <linearGradient
                  id="benchmarkGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor={selectedColor}
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor={selectedColor}
                    stopOpacity={0}
                  />
                </linearGradient>
              )}
            </defs>

            <XAxis
              dataKey="date"
              stroke="var(--primary)"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={30}
              tickFormatter={formatShortDate}
            />

            <YAxis
              stroke="var(--primary)"
              tickLine={false}
              axisLine={false}
              width="auto"
              tickMargin={6}
              domain={navScale.domain}
              ticks={navScale.ticks}
              tickFormatter={(value: number) => `${asINR(value)}`}
            />

            {benchmark && benchmarkValueScale && (
              <YAxis
                stroke="var(--primary)"
                yAxisId="right"
                orientation="right"
                dataKey={`benchmarkValues.${benchmark}`}
                tickLine={false}
                axisLine={false}
                width="auto"
                tickMargin={6}
                domain={benchmarkValueScale.domain}
                ticks={benchmarkValueScale.ticks}
                tickFormatter={(value: number) => asINR(Math.round(value))}
              />
            )}

            <ChartTooltip content={<CustomTooltip benchmark={benchmark} />} />

            <Area
              dataKey="portfolio"
              type="linear"
              name="Portfolio"
              stroke={portfolioColour}
              fill={isPortfolioUp ? "url(#portfolioUp)" : "url(#portfolioDown)"}
              fillOpacity={1}
              strokeWidth={2}
              dot={false}
            />

            {benchmark && (
              <Area
                dataKey={`benchmarks.${benchmark}`}
                type="linear"
                name={chartConfig[benchmark]?.label as string}
                stroke={selectedColor}
                fill="url(#benchmarkGradient)"
                fillOpacity={1}
                strokeWidth={2}
                dot={false}
              />
            )}
          </AreaChart>
        </ChartContainer>

        {benchmarkKeys.length > 0 && (
          <CustomLegend
            chartConfig={chartConfig}
            benchmarkKeys={benchmarkKeys}
            selected={benchmark}
            onSelect={(key) => {
              if (key) setBenchmark(key);
            }}
          />
        )}
      </CardContent>
    </Card>
  );
}

function CustomTooltip({ active, payload, label, benchmark }: any) {
  if (!active || !payload?.length) return null;
  if (typeof label !== "string" && typeof label !== "number") return null;

  return (
    <div className="min-w-[250px] rounded-lg border bg-background p-3 shadow-md">
      <div className="mb-2 text-xs text-muted-foreground">
        {formatLongDate(label)}
      </div>

      <div className="flex flex-col gap-1.5">
        {[...payload]
          .sort((a, b) => Number(b.value) - Number(a.value))
          .map((entry) => {
            const nav = Number(entry.value);
            const plPct = (nav / 100 - 1) * 100;
            const isUp = plPct >= 0;

            const isBenchmark =
              benchmark != null && entry.dataKey === `benchmarks.${benchmark}`;
            const benchmarkValue = isBenchmark
              ? Number(entry.payload?.benchmarkValues?.[benchmark])
              : NaN;

            return (
              <div
                key={entry.dataKey}
                className="grid grid-cols-[minmax(0,1fr)_auto_3.75rem] items-center gap-x-3 text-xs tabular-nums"
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    className="h-2 w-2 shrink-0 rounded-xs"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="truncate">{entry.name}</span>
                  {Number.isFinite(benchmarkValue) && (
                    <span className="shrink-0 text-muted-foreground">
                      ({asINR(Math.round(benchmarkValue))})
                    </span>
                  )}
                </div>

                <span className="text-right font-medium tabular-nums">
                  ₹{asINR(Number(nav.toFixed(1)))}
                </span>

                <span
                  className={`flex items-center justify-end gap-1 tabular-nums ${
                    isUp ? "text-profit" : "text-loss"
                  }`}
                >
                  {Math.abs(plPct).toFixed(2)}% {isUp ? "▲" : "▼"}
                </span>
              </div>
            );
          })}
      </div>
    </div>
  );
}

function CustomLegend({
  chartConfig,
  benchmarkKeys,
  selected,
  onSelect,
}: {
  chartConfig: ChartConfig;
  benchmarkKeys: string[];
  selected: string | null;
  onSelect: (key: string | null) => void;
}) {
  return (
    <div className="flex w-full flex-row flex-wrap items-center justify-center gap-x-6 gap-y-2 p-4 text-xs">
      {benchmarkKeys.map((key) => {
        const active = selected === key;

        return (
          <button
            key={key}
            type="button"
            onClick={() => {
              if (!active) onSelect(key);
            }}
            aria-pressed={active}
            className={`flex items-center gap-2 transition ${
              active
                ? "cursor-default opacity-100"
                : "opacity-50 hover:opacity-80"
            }`}
          >
            <span
              className="h-2 w-2 rounded-xs"
              style={{
                backgroundColor: BENCHMARK_COLOR_MAP[key] ?? "var(--primary)",
              }}
            />
            <span>{chartConfig[key]?.label ?? key}</span>
          </button>
        );
      })}
    </div>
  );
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

function niceScale(min: number, max: number, tickCount = 8) {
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

function niceTicksWithin(min: number, max: number, tickCount = 8) {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max) {
    return [min];
  }

  const step = niceStep(max - min, tickCount);
  const start = Math.ceil(min / step) * step;
  const end = Math.floor(max / step) * step;

  return ticksFrom(start, end, step);
}
