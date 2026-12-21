import { cn } from "@/lib/utils";

import type { ChartSeriesEntry } from "@/components/(dashboard)/explore/metrics/metric-history-chart-utils";
import { PRICE_KEY } from "@/components/(dashboard)/explore/metrics/metric-history-chart-utils";
import type { ChartConfig } from "@/components/ui/chart";

type MetricHistoryChartLegendProps = {
  series: ChartSeriesEntry[];
  chartConfig: ChartConfig;
  isSeriesHidden: (key: string) => boolean;
  onToggleSeries: (key: string) => void;
};

export function MetricHistoryChartLegend({
  series,
  chartConfig,
  isSeriesHidden,
  onToggleSeries,
}: MetricHistoryChartLegendProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-center gap-x-1 gap-y-1 px-2 pt-2">
      {series
        .filter(({ key }) => key !== PRICE_KEY)
        .map(({ key }) => {
          const active = !isSeriesHidden(key);

          return (
            <button
              key={key}
              type="button"
              onClick={() => onToggleSeries(key)}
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
  );
}
