"use client";

import { useEffect, useMemo, useState } from "react";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { useBreakpoint } from "@/lib/hooks/use-breakpoint";
import { BackTest } from "@/lib/types/backtest";
import { asINR, asPL, formatShortDate } from "@/lib/utils";

import { BackTestChartLegend } from "@/components/(dashboard)/portfolios/backtest/backtest-chart-legend";
import { BackTestChartTooltip } from "@/components/(dashboard)/portfolios/backtest/backtest-chart-tooltip";
import {
  BENCHMARK_COLOR_MAP,
  buildNavData,
  type NameMap,
  niceScale,
  niceTicksWithin,
} from "@/components/(dashboard)/portfolios/backtest/backtest-chart-utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
} from "@/components/ui/chart";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";

type BackTestAreaChartProps = {
  backtest: BackTest;
  onRangeChange: (startDate: string, endDate: string) => void;
};

export function BackTestAreaChart({
  backtest,
  onRangeChange,
}: BackTestAreaChartProps) {
  const breakpoint = useBreakpoint();
  const tickCount =
    breakpoint === "base"
      ? 5
      : breakpoint === "sm" || breakpoint === "md"
        ? 6
        : 8;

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

    return niceScale(min, max, tickCount);
  }, [chartData, benchmark, tickCount]);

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

    return {
      domain,
      ticks: niceTicksWithin(domain[0], domain[1], tickCount),
    };
  }, [navScale, benchmarkValuePerNav, tickCount]);

  return (
    <Card className="flex w-full min-h-0 flex-col gap-2 rounded-none border-0 py-0 shadow-none md:flex-1">
      <CardHeader className="grid shrink-0 grid-cols-1 items-center gap-3 px-3 py-3 sm:gap-4 sm:px-4 sm:py-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="font-semibold">Performance</span>
          <span className="text-xs text-muted-foreground sm:text-sm">
            Portfolio NAV vs Benchmarks
          </span>
        </div>

        <div className="flex min-w-0 justify-center">
          <DatePickerWithRange
            startDate={backtest.startDate}
            endDate={backtest.endDate}
            onDateChange={onRangeChange}
          />
        </div>

        <div className="flex w-full min-w-0 flex-col gap-1 text-xs sm:text-sm lg:w-auto lg:min-w-[180px] lg:justify-self-end">
          <div className="flex flex-row items-center justify-between gap-4">
            <div className="flex min-w-0 flex-row items-center gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-xs"
                style={{ backgroundColor: portfolioColour }}
              />
              <span className="truncate text-muted-foreground">Portfolio</span>
            </div>

            <span className="shrink-0 font-semibold tabular-nums">
              {asPL(Number(backtest.pl))}
            </span>
          </div>

          {selectedBenchmark && (
            <div className="flex flex-row items-center justify-between gap-4">
              <div className="flex min-w-0 flex-row items-center gap-2">
                <span
                  className="h-2 w-2 shrink-0 rounded-xs"
                  style={{ backgroundColor: selectedColor }}
                />
                <span className="truncate text-muted-foreground">
                  {selectedBenchmark.name}
                </span>
              </div>

              <span className="shrink-0 font-semibold tabular-nums">
                {asPL(Number(selectedBenchmark.pl))}
              </span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col px-3 pb-0 sm:px-4 md:min-h-0 md:flex-1">
        <ChartContainer
          config={chartConfig}
          className="h-[52dvh] max-h-[420px] min-h-[260px] w-full aspect-auto select-none md:h-0 md:max-h-none md:min-h-0 md:flex-1 [&_g[class*='recharts-zIndex-layer']]:outline-hidden"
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

            <ChartTooltip
              content={<BackTestChartTooltip benchmark={benchmark} />}
            />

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
          <BackTestChartLegend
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
