import type { ChartConfig } from "@/components/ui/chart";
import { BENCHMARK_COLOR_MAP } from "@/components/(dashboard)/portfolios/backtest/backtest-chart-utils";

type BackTestChartLegendProps = {
  chartConfig: ChartConfig;
  benchmarkKeys: string[];
  selected: string | null;
  onSelect: (key: string | null) => void;
};

export function BackTestChartLegend({
  chartConfig,
  benchmarkKeys,
  selected,
  onSelect,
}: BackTestChartLegendProps) {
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
