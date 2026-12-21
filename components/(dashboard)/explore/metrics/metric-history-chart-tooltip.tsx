import type { Metric } from "@/lib/types/metric";

import {
  type ChartSeriesEntry,
  formatMetricValue,
  formatTooltipDate,
  metricValueFormat,
  PRICE_KEY,
} from "@/components/(dashboard)/explore/metrics/metric-history-chart-utils";
import { type ChartConfig, ChartTooltipContent } from "@/components/ui/chart";

type MetricHistoryChartTooltipProps = {
  active?: boolean;
  payload?: readonly any[];
  label?: string | number;
  series: ChartSeriesEntry[];
  chartConfig: ChartConfig;
  type: Metric["type"];
  hidden: boolean;
};

export function MetricHistoryChartTooltip({
  active,
  payload,
  label,
  series,
  chartConfig,
  type,
  hidden,
}: MetricHistoryChartTooltipProps) {
  if (hidden) {
    return null;
  }

  const order = new Map(series.map(({ key }, index) => [key, index] as const));

  const sortedPayload = [...(payload ?? [])].sort((a, b) => {
    const aIndex = order.get(String(a.dataKey)) ?? Number.MAX_SAFE_INTEGER;
    const bIndex = order.get(String(b.dataKey)) ?? Number.MAX_SAFE_INTEGER;

    return aIndex - bIndex;
  });

  return (
    <ChartTooltipContent
      active={active}
      payload={sortedPayload}
      label={label}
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
}
