import { asINR, formatLongDate } from "@/lib/utils";

type BackTestChartTooltipProps = {
  active?: boolean;
  payload?: any[];
  label?: string | number;
  benchmark: string | null;
};

export function BackTestChartTooltip({
  active,
  payload,
  label,
  benchmark,
}: BackTestChartTooltipProps) {
  if (!active || !payload?.length) return null;
  if (typeof label !== "string" && typeof label !== "number") return null;

  return (
    <div className="min-w-[220px] max-w-[calc(100vw-2rem)] rounded-lg border bg-background p-2.5 shadow-md sm:min-w-[250px] sm:p-3">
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
                className="grid grid-cols-[minmax(0,1fr)_auto_3.75rem] items-center gap-x-2 text-xs tabular-nums sm:gap-x-3"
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
