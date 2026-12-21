"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { ChartLine } from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  XAxis,
  YAxis,
  type MouseHandlerDataParam,
} from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import type { MarketData } from "@/lib/types/security";
import type { Metric } from "@/lib/types/metric";
import { cn, parseYYYYMMDD } from "@/lib/utils";

const SERIES_COLORS = ["#3B82F6", "#EC4899", "#F59E0B", "#8B5CF6", "#06B6D4"];

const PRICE_KEY = "price";
const PRICE_LABEL = "Price";

const PRICE_UP_COLOR = "#16a34a";
const PRICE_DOWN_COLOR = "#dc2626";

type ValueFormat = "price" | "volume" | "percent" | "number";

const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const inrNumber = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const wholeNumber = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

function metricValueFormat(type: string): ValueFormat {
  switch (type) {
    case "SMA":
    case "ATR":
      return "price";
    case "VMA":
      return "volume";
    case "ROC":
      return "percent";
    default:
      return "number";
  }
}

function formatMetricValue(value: number, format: ValueFormat) {
  switch (format) {
    case "price":
      return inrNumber.format(value);
    case "volume":
      return wholeNumber.format(value);
    case "percent":
      return `${value.toFixed(1)}%`;
    default:
      return value.toFixed(1);
  }
}

function formatAxisValue(value: number, format: ValueFormat) {
  switch (format) {
    case "price":
      return `₹${compactNumber.format(value)}`;
    case "volume":
      return compactNumber.format(value);
    case "percent":
      return `${value.toFixed(1)}%`;
    default:
      return value.toFixed(1);
  }
}

function parseChartDate(value: string | number) {
  return typeof value === "string"
    ? parseYYYYMMDD(value.slice(0, 10))
    : new Date(value);
}

function formatTooltipDate(value: string | number) {
  return parseChartDate(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

type ChartDomain = [number, number] | ["auto", "auto"];

type ChartSelection = {
  start: number;
  end: number;
} | null;

function computeDomain(
  chartData: Record<string, string | number>[],
  keys: string[],
): ChartDomain {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;

  chartData.forEach((row) => {
    keys.forEach((key) => {
      const value = Number(row[key]);
      if (Number.isFinite(value)) {
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    });
  });

  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return ["auto", "auto"];
  }

  const span = max - min;
  const padding = span > 0 ? span * 0.05 : Math.abs(max) * 0.05 || 1;

  return [min - padding, max + padding];
}

type MetricHistoryChartProps = {
  data: MarketData[];
  metrics: Metric[];
  type: Metric["type"];
  className?: string;
};

export function MetricHistoryChart({
  data,
  metrics,
  type,
  className,
}: MetricHistoryChartProps) {
  const gradientId = `metric-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const { chartData, chartConfig, series } = useMemo(() => {
    const seriesMap = new Map<string, { label: string; period: number }>();
    const rows: Record<string, string | number>[] = [];
    const typedMetrics = metrics.filter((metric) => metric.type === type);

    [...data]
      .sort(
        (a, b) =>
          parseYYYYMMDD(a.date.slice(0, 10)).getTime() -
          parseYYYYMMDD(b.date.slice(0, 10)).getTime(),
      )
      .forEach((marketData) => {
        const row: Record<string, string | number> = { date: marketData.date };

        typedMetrics.forEach((metric) => {
          seriesMap.set(metric.name, {
            label: metric.name.replace(/_/g, ""),
            period: metric.period,
          });

          const metricValue = marketData.metrics?.find(
            (item) => item.id === metric.id,
          )?.value;

          if (metricValue !== undefined) {
            row[metric.name] = Number(metricValue);
          }
        });

        row[PRICE_KEY] = Number(marketData.close);

        rows.push(row);
      });

    const sortedSeries = Array.from(seriesMap.entries()).sort(
      (a, b) => b[1].period - a[1].period,
    );

    const config: ChartConfig = {};
    sortedSeries.forEach(([key, { label }], index) => {
      config[key] = {
        label,
        color: SERIES_COLORS[index % SERIES_COLORS.length],
      };
    });

    const priceStart = Number(rows[0]?.[PRICE_KEY]);
    const priceEnd = Number(rows[rows.length - 1]?.[PRICE_KEY]);
    const isPriceUp =
      !Number.isFinite(priceStart) ||
      !Number.isFinite(priceEnd) ||
      priceEnd >= priceStart;

    config[PRICE_KEY] = {
      label: PRICE_LABEL,
      color: isPriceUp ? PRICE_UP_COLOR : PRICE_DOWN_COLOR,
    };

    return {
      chartData: rows,
      chartConfig: config,
      series: [
        { key: PRICE_KEY, label: PRICE_LABEL, period: Infinity },
        ...sortedSeries.map(([key, meta]) => ({ key, ...meta })),
      ],
    };
  }, [data, metrics, type]);

  const dateSpanDays = useMemo(() => {
    if (chartData.length < 2) {
      return 0;
    }

    const start = parseChartDate(chartData[0].date).getTime();
    const end = parseChartDate(chartData[chartData.length - 1].date).getTime();

    return Math.abs(end - start) / 86_400_000;
  }, [chartData]);

  const formatAxisDate = (value: string | number) =>
    parseChartDate(value).toLocaleDateString(
      "en-US",
      dateSpanDays <= 120
        ? { month: "short", day: "numeric" }
        : { month: "short", year: "2-digit" },
    );

  const [hiddenSeries, setHiddenSeries] = useState<Record<string, boolean>>({});

  const defaultVisibleKeys = useMemo(() => {
    const metricSeries = series.filter(({ key }) => key !== PRICE_KEY);
    const preferred = metricSeries[0];

    return new Set(preferred ? [preferred.key] : []);
  }, [series]);

  const isSeriesHidden = (key: string) =>
    hiddenSeries[key] ?? !defaultVisibleKeys.has(key);

  const toggleSeries = (key: string) => {
    setHiddenSeries((current) => ({
      ...current,
      [key]: !(current[key] ?? !defaultVisibleKeys.has(key)),
    }));
  };

  const [dragStart, setDragStart] = useState<number | null>(null);
  const [selection, setSelection] = useState<ChartSelection>(null);

  useEffect(() => {
    setDragStart(null);
    setSelection(null);
  }, [data, type]);

  const getIndex = (state: MouseHandlerDataParam): number | null => {
    const { activeTooltipIndex, activeLabel } = state;
    const index =
      typeof activeTooltipIndex === "number"
        ? activeTooltipIndex
        : chartData.findIndex(({ date }) => date === activeLabel);

    return Number.isInteger(index) && index >= 0 && index < chartData.length
      ? index
      : null;
  };

  const handleMouseDown = (state: MouseHandlerDataParam) => {
    const index = getIndex(state);
    if (index === null) {
      return;
    }

    setDragStart(index);
    setSelection({ start: index, end: index });
  };

  const handleMouseMove = (state: MouseHandlerDataParam) => {
    if (dragStart === null) {
      return;
    }

    const index = getIndex(state);
    if (index === null) {
      return;
    }

    setSelection({
      start: Math.min(dragStart, index),
      end: Math.max(dragStart, index),
    });
  };

  const handleMouseUp = (state: MouseHandlerDataParam) => {
    if (dragStart === null) {
      return;
    }

    const index = getIndex(state) ?? dragStart;
    const start = Math.min(dragStart, index);
    const end = Math.max(dragStart, index);

    setDragStart(null);
    setSelection(start === end ? null : { start, end });
  };

  const handleMouseLeave = () => {
    if (dragStart === null) {
      return;
    }

    setDragStart(null);
    setSelection((current) =>
      current && current.start !== current.end ? current : null,
    );
  };

  const domains = useMemo(() => {
    const metricKeys = series
      .filter(({ key }) => key !== PRICE_KEY)
      .map(({ key }) => key);
    const priceKeys = series
      .filter(({ key }) => key === PRICE_KEY)
      .map(({ key }) => key);

    // Use every legend entry (not just the visible ones) so toggling a series
    // does not rescale the axes.
    // SMA is a price-unit metric, so both axes need to share the same domain
    // to stay comparable with the price series.
    if (type === "SMA") {
      const shared = computeDomain(chartData, [...metricKeys, ...priceKeys]);

      return { metric: shared, price: shared };
    }

    let metric = computeDomain(chartData, metricKeys);

    // ROC is expressed in percent; keep the 0% baseline inside the visible
    // domain so the zero reference line is always shown.
    if (type === "ROC") {
      const [min, max] = metric;

      if (typeof min === "number" && typeof max === "number") {
        metric = [Math.min(0, min), Math.max(0, max)];
      }
    }

    return {
      metric,
      price: computeDomain(chartData, priceKeys),
    };
  }, [chartData, series, type]);

  const hasMetricSeries = series.some(({ key }) => key !== PRICE_KEY);
  const priceBaseValue =
    typeof domains.price[0] === "number" ? domains.price[0] : undefined;

  const selectionSummary = useMemo(() => {
    if (!selection) {
      return null;
    }

    const startRow = chartData[selection.start];
    const endRow = chartData[selection.end];

    if (!startRow || !endRow) {
      return null;
    }

    const startPrice = Number(startRow[PRICE_KEY]);
    const endPrice = Number(endRow[PRICE_KEY]);

    if (!Number.isFinite(startPrice) || !Number.isFinite(endPrice)) {
      return null;
    }

    const change = endPrice - startPrice;
    const changePct = startPrice !== 0 ? (change / startPrice) * 100 : 0;

    return {
      startDate: startRow.date,
      endDate: endRow.date,
      startPrice,
      endPrice,
      change,
      changePct,
    };
  }, [chartData, selection]);

  const selectionCenterPercent = useMemo(() => {
    if (!selection || chartData.length < 2) {
      return 50;
    }

    const midpoint = (selection.start + selection.end) / 2;

    return Math.min(
      88,
      Math.max(12, (midpoint / (chartData.length - 1)) * 100),
    );
  }, [selection, chartData.length]);

  const selectionChangeColor =
    !selectionSummary || selectionSummary.change === 0
      ? "text-muted-foreground"
      : selectionSummary.change < 0
        ? "text-loss"
        : "text-profit";

  if (!chartData.length || !hasMetricSeries) {
    return (
      <Empty className={cn("min-h-[200px] flex-1 border-0 p-0", className)}>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ChartLine />
          </EmptyMedia>
          <EmptyTitle className="text-base">No historical data</EmptyTitle>
          <EmptyDescription>
            No {type} history is available for this range.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col gap-1", className)}>
      <div className="relative min-h-0 flex-1 select-none">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-full min-h-[200px] w-full tabular-nums [&_g[class*='recharts-zIndex-layer']]:outline-hidden"
        >
          <ComposedChart
            accessibilityLayer
            data={chartData}
            className="cursor-crosshair"
            margin={{ top: 4, right: 4, left: 4, bottom: 0 }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
          >
            <defs>
              <linearGradient
                id={`${gradientId}-price`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor={`var(--color-${PRICE_KEY})`}
                  stopOpacity={0.4}
                />
                <stop
                  offset="95%"
                  stopColor={`var(--color-${PRICE_KEY})`}
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid vertical={false} />

            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tick={{ fontSize: 10 }}
              tickFormatter={formatAxisDate}
            />

            <YAxis
              yAxisId="left"
              tickLine={false}
              axisLine={false}
              tickMargin={6}
              width={56}
              tick={{ fontSize: 10 }}
              domain={domains.metric}
              tickFormatter={(value: number) =>
                formatAxisValue(value, metricValueFormat(type))
              }
            />

            <YAxis
              yAxisId="right"
              orientation="right"
              tickLine={false}
              axisLine={false}
              tickMargin={6}
              width={56}
              tick={{ fontSize: 10 }}
              domain={domains.price}
              tickFormatter={(value: number) => formatAxisValue(value, "price")}
            />

            {type === "ROC" && (
              <ReferenceLine
                yAxisId="left"
                y={0}
                stroke="var(--muted-foreground)"
                strokeDasharray="3 3"
                strokeOpacity={0.6}
                zIndex={900}
              />
            )}

            {selection && selection.start !== selection.end && (
              <ReferenceArea
                x1={chartData[selection.start]?.date}
                x2={chartData[selection.end]?.date}
                fill="var(--primary)"
                fillOpacity={0.12}
                strokeOpacity={0}
              />
            )}

            <ChartTooltip
              content={(props) => {
                if (dragStart !== null) {
                  return null;
                }

                const order = new Map(
                  series.map(({ key }, index) => [key, index] as const),
                );

                const payload = [...props.payload].sort((a, b) => {
                  const aIndex =
                    order.get(String(a.dataKey)) ?? Number.MAX_SAFE_INTEGER;
                  const bIndex =
                    order.get(String(b.dataKey)) ?? Number.MAX_SAFE_INTEGER;

                  return aIndex - bIndex;
                });

                return (
                  <ChartTooltipContent
                    active={props.active}
                    payload={payload}
                    label={props.label}
                    labelFormatter={(value) =>
                      typeof value === "string" || typeof value === "number"
                        ? formatTooltipDate(value)
                        : value
                    }
                    formatter={(value, name, item) => {
                      const key = String(item?.dataKey ?? "");
                      const color = chartConfig[key]?.color;
                      const isPrice = key === PRICE_KEY;

                      return (
                        <div className="flex w-full items-center gap-2">
                          <span
                            aria-hidden
                            className="size-2 shrink-0 rounded-[2px]"
                            style={{ backgroundColor: color }}
                          />

                          <span className="min-w-0 flex-1 truncate text-muted-foreground">
                            {name}
                          </span>

                          <span className="shrink-0 text-right font-mono font-medium tabular-nums">
                            {formatMetricValue(
                              Number(value),
                              isPrice ? "price" : metricValueFormat(type),
                            )}
                          </span>
                        </div>
                      );
                    }}
                  />
                );
              }}
            />

            <Area
              yAxisId="right"
              type="linear"
              dataKey={PRICE_KEY}
              name={PRICE_LABEL}
              stroke={`var(--color-${PRICE_KEY})`}
              strokeWidth={1}
              fill={`url(#${gradientId}-price)`}
              fillOpacity={1}
              baseValue={priceBaseValue}
              dot={false}
              activeDot={false}
            />

            {series
              .filter(({ key }) => key !== PRICE_KEY && !isSeriesHidden(key))
              .map(({ key }) => (
                <Line
                  key={key}
                  yAxisId="left"
                  type="linear"
                  dataKey={key}
                  name={String(chartConfig[key]?.label ?? key)}
                  stroke={`var(--color-${key})`}
                  strokeWidth={1.5}
                  dot={false}
                  activeDot={false}
                />
              ))}

            {selectionSummary && (
              <>
                <ReferenceLine
                  yAxisId="right"
                  x={selectionSummary.startDate}
                  stroke="var(--primary)"
                  strokeDasharray="3 3"
                  strokeOpacity={0.7}
                  zIndex={900}
                />
                <ReferenceLine
                  yAxisId="right"
                  x={selectionSummary.endDate}
                  stroke={`var(--color-${PRICE_KEY})`}
                  strokeDasharray="3 3"
                  strokeOpacity={0.7}
                  zIndex={900}
                />
                <ReferenceDot
                  yAxisId="right"
                  x={selectionSummary.startDate}
                  y={selectionSummary.startPrice}
                  r={4}
                  fill="var(--background)"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  zIndex={1000}
                />
                <ReferenceDot
                  yAxisId="right"
                  x={selectionSummary.endDate}
                  y={selectionSummary.endPrice}
                  r={4}
                  fill={
                    selectionSummary.change < 0
                      ? PRICE_DOWN_COLOR
                      : PRICE_UP_COLOR
                  }
                  stroke="var(--background)"
                  strokeWidth={2}
                  zIndex={1000}
                />
              </>
            )}
          </ComposedChart>
        </ChartContainer>

        {selectionSummary && (
          <div
            className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 bg-background/90 px-2.5 py-1.5 text-xs shadow-sm backdrop-blur-sm flex flex-col items-center"
            style={{ left: `${selectionCenterPercent}%` }}
          >
            <div className="flex items-center gap-1 text-muted-foreground">
              <span>{formatTooltipDate(selectionSummary.startDate)}</span>
              <span aria-hidden>→</span>
              <span>{formatTooltipDate(selectionSummary.endDate)}</span>
            </div>
            <div
              className={cn(
                "mt-0.5 font-medium tabular-nums",
                selectionChangeColor,
              )}
            >
              {selectionSummary.change > 0 ? "+" : ""}
              {inrNumber.format(selectionSummary.change)}
              <span className="ml-1">
                ({selectionSummary.changePct > 0 ? "+" : ""}
                {selectionSummary.changePct.toFixed(2)}%)
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-center gap-x-1 gap-y-1 px-2 pt-2">
        {series
          .filter(({ key }) => key !== PRICE_KEY)
          .map(({ key }) => {
            const active = !isSeriesHidden(key);

            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleSeries(key)}
                aria-pressed={active}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-xs transition outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "text-foreground hover:bg-muted"
                    : "text-muted-foreground opacity-60 hover:bg-muted hover:opacity-100",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-2 shrink-0 rounded-[2px]",
                    !active && "opacity-50",
                  )}
                  style={{ backgroundColor: chartConfig[key]?.color }}
                />
                <span className="truncate">
                  {chartConfig[key]?.label ?? key}
                </span>
              </button>
            );
          })}
      </div>
    </div>
  );
}
