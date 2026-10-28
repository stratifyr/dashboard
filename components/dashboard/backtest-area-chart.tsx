"use client";

import { useMemo, useState } from "react";

import { BackTest, SnapShot } from "@/lib/types/backtest";
import { asINR, asPL, formatLongDate, formatShortDate } from "@/lib/utils";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";
import { BackTestMonteCarloChart } from "@/components/dashboard/backtest-monte-carlo-chart";

type ChartPoint = {
  date: string;
  portfolio: number;
  benchmarks: Record<string, number>;
};

const BENCHMARK_COLOR_MAP: Record<string, string> = {
  NIFTYBEES: "#3B82F6",
  NEXT50IETF: "#EC4899",
  MIDCAPETF: "#F59E0B",
  HDFCSML250: "#8B5CF6",
  GOLDBEES: "#D4AF37",
  SILVERBEES: "#C0C0C0",
  LIQUIDCASE: "#06B6D4",
};

type NameMap = Record<string, string>;

function buildNavData(snapshots: SnapShot[]): ChartPoint[] {
  return snapshots.map((s) => {
    const benchmarks: Record<string, number> = {};

    s.benchMarks.forEach((b) => {
      benchmarks[b.symbol] = Number(b.nav);
    });

    return {
      date: s.date,
      portfolio: Number(s.nav),
      benchmarks,
    };
  });
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  if (typeof label !== "string" && typeof label !== "number") return null;

  return (
    <div className="min-w-[250px] rounded-lg border bg-background p-3 shadow-md">
      <div className="mb-2 text-xs text-muted-foreground">
        {formatLongDate(label)}
      </div>

      <div className="flex flex-col gap-1">
        {[...payload]
          .sort((a, b) => Number(b.value) - Number(a.value))
          .map((entry) => {
            const value = Number(entry.value);
            const plPct = (value / 100 - 1) * 100;
            const isUp = plPct >= 0;

            return (
              <div
                key={entry.dataKey}
                className="flex flex-row items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2 pr-5">
                  <span
                    className="h-2 w-2 rounded-xs text-xs"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span>{entry.name}</span>
                </div>

                <div className="flex flex-row justify-between items-center gap-2 tabular-nums text-xs">
                  <span>₹{asINR(Number(value.toFixed(1)))}</span>

                  <span
                    className={`flex items-center gap-1 text-xs ${
                      isUp ? "text-profit" : "text-loss"
                    }`}
                  >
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

export function BackTestAreaChart({ backtest }: { backtest: BackTest }) {
  const [view, setView] = useState<"equity" | "monte-carlo">("equity");

  const chartData = useMemo(
    () => buildNavData(backtest.snapshots),
    [backtest.snapshots],
  );

  const nameMap: NameMap = useMemo(() => {
    const map: NameMap = {};
    backtest.snapshots[0]?.benchMarks.forEach((b) => {
      map[b.symbol] = b.name;
    });
    return map;
  }, [backtest.snapshots]);

  const benchmarkKeys = useMemo(
    () => Object.keys(chartData[0]?.benchmarks ?? {}),
    [chartData],
  );

  const [benchmark, setBenchmark] = useState<string | null>(
    backtest.benchMarks[0].symbol,
  );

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
    ? BENCHMARK_COLOR_MAP[benchmark]
    : "var(--primary)";
  const selectedBenchmark = backtest.benchMarks.find(
    (b) => b.symbol === benchmark,
  );

  return (
    <Card className="py-4 sm:py-0 w-full h-auto md:h-[calc(100dvh-242px)] pb-2 gap-2">
      <CardHeader className="px-6 py-4 flex flex-col gap-3 lg:flex-row lg:gap-10 lg:items-center lg:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold">Performance</span>
          </div>

          <span className="text-sm text-muted-foreground w-[200px]">
            {view === "equity"
              ? "Portfolio NAV vs Benchmarks"
              : "Resampling with Replacement"}
          </span>
        </div>

        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={view}
          onValueChange={(value) =>
            value && setView(value as "equity" | "monte-carlo")
          }
          className="h-8"
        >
          <ToggleGroupItem value="equity" className="text-xs px-3">
            Equity Curve
          </ToggleGroupItem>
          <ToggleGroupItem value="monte-carlo" className="text-xs px-3">
            Monte Carlo
          </ToggleGroupItem>
        </ToggleGroup>
        <div className="flex flex-col text-sm w-[175px]">
          <div className="flex flex-row justify-between items-center">
            <div className="flex flex-row gap-2 items-center">
              <span
                className="h-2 w-2 rounded-xs"
                style={{ backgroundColor: portfolioColour }}
              />
              <span className="text-muted-foreground">Portfolio</span>
            </div>

            <span className="font-semibold">{asPL(Number(backtest.pl))}</span>
          </div>
          {benchmark && (
            <div className="flex flex-row justify-between items-center">
              <div className="flex flex-row gap-2 items-center">
                <span
                  className="h-2 w-2 rounded-xs"
                  style={{ backgroundColor: selectedColor }}
                />
                <span className="text-muted-foreground">
                  {selectedBenchmark?.name}
                </span>
              </div>
              <span className="font-semibold">
                {asPL(Number(selectedBenchmark?.pl))}
              </span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="">
        {view === "equity" ? (
          <>
            <ChartContainer
              config={chartConfig}
              className="px-1 w-full h-[50dvh] md:h-[calc(100dvh-380px)]"
            >
              <AreaChart data={chartData}>
                <CartesianGrid vertical={false} />
                <defs>
                  <linearGradient id="portfolioUp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                  </linearGradient>

                  <linearGradient
                    id="portfolioDown"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#dc2626" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#dc2626" stopOpacity={0} />
                  </linearGradient>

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
                </defs>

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
                  domain={[(min: number) => min - 2, (max: number) => max + 2]}
                  tickFormatter={(value: number) => `₹${Math.round(value)}`}
                />

                <ChartTooltip content={<CustomTooltip />} />

                <Area
                  dataKey="portfolio"
                  type="linear"
                  name="Portfolio"
                  stroke={portfolioColour}
                  fill={
                    isPortfolioUp ? "url(#portfolioUp)" : "url(#portfolioDown)"
                  }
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
            <CustomLegend
              chartConfig={chartConfig}
              benchmarkKeys={benchmarkKeys}
              selected={benchmark}
              onSelect={setBenchmark}
            />
          </>
        ) : (
          <BackTestMonteCarloChart snapshots={backtest.snapshots} />
        )}
      </CardContent>
    </Card>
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
  onSelect: (key: string) => void;
}) {
  return (
    <div className="flex flex-row justify-center gap-8 px-10 items-center text-xs w-full pt-5">
      {benchmarkKeys.map((key) => {
        const active = selected === key;

        return (
          <button
            key={key}
            onClick={() => onSelect(active ? "" : key)}
            className={`flex items-center gap-2 transition ${
              active ? "opacity-100" : "opacity-50 hover:opacity-80"
            }`}
          >
            <span
              className="h-2 w-2 rounded-xs"
              style={{ backgroundColor: BENCHMARK_COLOR_MAP[key] }}
            />
            <span>{chartConfig[key]?.label ?? key}</span>
          </button>
        );
      })}
    </div>
  );
}
