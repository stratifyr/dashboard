"use client";

import { useEffect, useId, useMemo, useState } from "react";

import { ChartLine } from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  type MouseHandlerDataParam,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";

import type { Metric } from "@/lib/types/metric";
import type { MarketData } from "@/lib/types/security";
import { cn } from "@/lib/utils";

import { MetricHistoryChartLegend } from "@/components/(dashboard)/explore/metrics/metric-history-chart-legend";
import { MetricHistoryChartTooltip } from "@/components/(dashboard)/explore/metrics/metric-history-chart-tooltip";
import {
  buildChartSeries,
  type ChartSelection,
  computeDomain,
  formatAxisValue,
  formatTooltipDate,
  inrNumber,
  metricValueFormat,
  parseChartDate,
  PRICE_DOWN_COLOR,
  PRICE_KEY,
  PRICE_LABEL,
  PRICE_UP_COLOR,
} from "@/components/(dashboard)/explore/metrics/metric-history-chart-utils";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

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
  const { chartData, chartConfig, series } = useMemo(
    () => buildChartSeries(data, metrics, type),
    [data, metrics, type],
  );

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
              content={(props) => (
                <MetricHistoryChartTooltip
                  {...props}
                  series={series}
                  chartConfig={chartConfig}
                  type={type}
                  hidden={dragStart !== null}
                />
              )}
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

      <MetricHistoryChartLegend
        series={series}
        chartConfig={chartConfig}
        isSeriesHidden={isSeriesHidden}
        onToggleSeries={toggleSeries}
      />
    </div>
  );
}
