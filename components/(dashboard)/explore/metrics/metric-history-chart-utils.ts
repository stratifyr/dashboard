import type { Metric } from "@/lib/types/metric";
import type { MarketData } from "@/lib/types/security";
import { parseYYYYMMDD } from "@/lib/utils";

import type { ChartConfig } from "@/components/ui/chart";

export const SERIES_COLORS = [
  "#3B82F6",
  "#EC4899",
  "#F59E0B",
  "#8B5CF6",
  "#06B6D4",
];

export const PRICE_KEY = "price";
export const PRICE_LABEL = "Price";

export const PRICE_UP_COLOR = "#16a34a";
export const PRICE_DOWN_COLOR = "#dc2626";

export type ChartSeriesEntry = {
  key: string;
  label: string;
  period: number;
};

export type ChartRow = Record<string, string | number>;

export type ChartSeriesData = {
  chartData: ChartRow[];
  chartConfig: ChartConfig;
  series: ChartSeriesEntry[];
};

export function buildChartSeries(
  data: MarketData[],
  metrics: Metric[],
  type: Metric["type"],
): ChartSeriesData {
  const seriesMap = new Map<string, { label: string; period: number }>();
  const rows: ChartRow[] = [];
  const typedMetrics = metrics.filter((metric) => metric.type === type);

  [...data]
    .sort(
      (a, b) =>
        parseYYYYMMDD(a.date.slice(0, 10)).getTime() -
        parseYYYYMMDD(b.date.slice(0, 10)).getTime(),
    )
    .forEach((marketData) => {
      const row: ChartRow = { date: marketData.date };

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
}

type ValueFormat = "price" | "volume" | "percent" | "number";

const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const inrNumber = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const wholeNumber = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function metricValueFormat(type: string): ValueFormat {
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

export function formatMetricValue(value: number, format: ValueFormat) {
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

export function formatAxisValue(value: number, format: ValueFormat) {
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

export function parseChartDate(value: string | number) {
  return typeof value === "string"
    ? parseYYYYMMDD(value.slice(0, 10))
    : new Date(value);
}

export function formatTooltipDate(value: string | number) {
  return parseChartDate(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export type ChartDomain = [number, number] | ["auto", "auto"];

export type ChartSelection = {
  start: number;
  end: number;
} | null;

export function computeDomain(
  chartData: ChartRow[],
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
