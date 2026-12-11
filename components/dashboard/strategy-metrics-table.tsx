"use client";

import { useState, type ReactNode } from "react";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";

import { useColumnVisibility } from "@/lib/hooks/use-column-visibility";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { DataTable } from "@/components/DataTable";
import {
  INDICATOR_ICONS,
  INTERPRETATIONS,
  METRIC_NAMES,
} from "@/lib/metric-meta";
import type { Strategy, StrategyMetric } from "@/lib/types/strategy";
import { cn } from "@/lib/utils";

const columns: ColumnDef<StrategyMetric>[] = [
  {
    id: "weight",
    accessorFn: (row) => row.weight,
    header: "Metric",
    enableHiding: false,
    cell: ({ row }) => {
      const metric = row.original;
      const [name, subscript] = metric.name.split("_");
      const IndicatorIcon = INDICATOR_ICONS[metric.indicator];

      return (
        <div className="flex flex-col justify-center gap-1.5 pl-2 max-w-[300px] whitespace-normal">
          <div className="flex flex-row justify-between">
            <div className="flex items-center gap-2">
              <span className="font-medium">
                {name}
                {subscript && <sub>{subscript}</sub>}
              </span>

              <Badge
                variant="outline"
                className="items-center gap-1 py-0 text-xs text-muted-foreground"
              >
                {metric.indicator}
                {IndicatorIcon && <IndicatorIcon className="size-3" />}
              </Badge>
            </div>
            <WeightCell weight={Number(row.original.weight)} />
          </div>

          <span className="text-xs text-muted-foreground">
            {METRIC_NAMES[metric.type] ?? metric.type} · {metric.period} trading
            days
          </span>
          <span className="text-xs text-wrap pt-2 text-muted-foreground">
            {INTERPRETATIONS[metric.type]}
          </span>
        </div>
      );
    },
  },
  {
    id: "value",
    meta: { className: "hidden md:table-cell" },
    header: () => (
      <CenteredHeader
        label={
          <>
            Value
            <span className="text-muted-foreground pl-2">
              M<sub>i</sub>
            </span>
          </>
        }
      />
    ),
    cell: ({ row }) => (
      <div className="mx-auto w-[250px] p-2 text-center">
        <ValueFormula metric={row.original} />
      </div>
    ),
  },
  {
    id: "normalizedValue",
    meta: { className: "hidden md:table-cell" },
    header: () => (
      <CenteredHeader
        label={
          <>
            Scaled Value
            <span className="text-muted-foreground pl-2">
              M<sub>i</sub>
              <sup>S</sup>
            </span>
          </>
        }
      />
    ),
    cell: ({ row }) => (
      <div className="mx-auto w-[250px] p-2 text-center">
        <ScaledValueFormula metric={row.original} />
      </div>
    ),
  },
  {
    id: "relativeScore",
    meta: { className: "hidden md:table-cell" },
    header: () => (
      <CenteredHeader
        label={
          <>
            Relative Score
            <span className="text-muted-foreground pl-2">
              M<sub>i</sub>
              <sup>R</sup>
            </span>
          </>
        }
      />
    ),
    cell: ({ row }) => (
      <div className="mx-auto w-[250px] p-2 text-center">
        <RelativeScoreFormula metric={row.original} />
      </div>
    ),
  },
];

function CenteredHeader({ label }: { label: ReactNode }) {
  return (
    <div className="flex w-full items-center justify-center whitespace-nowrap text-center">
      {label}
    </div>
  );
}

type PortfolioMetricsTableProps = {
  strategy: Strategy;
};

export function PortfolioMetricsTable({
  strategy,
}: PortfolioMetricsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "weight", desc: true },
  ]);

  const hiddenColumns: VisibilityState = {};

  const [columnVisibility, setColumnVisibility] = useColumnVisibility(
    "strategy-metrics",
    hiddenColumns,
  );

  const table = useReactTable({
    data: strategy.strategyMetrics,
    columns,
    state: {
      sorting,
      columnVisibility,
    },
    getRowId: (row) => row.id.toString(),
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <Tabs defaultValue="outline" className="h-full w-full">
      <div className="flex h-auto flex-col md:h-[calc(100dvh-245px)]">
        <TabsContent
          value="outline"
          className="flex h-full min-h-0 flex-col gap-4"
        >
          <DataTable
            data={strategy.strategyMetrics}
            table={table}
            columns={columns}
            skipPagination
          />
        </TabsContent>
      </div>
    </Tabs>
  );
}

function FormulaFraction({
  numerator,
  denominator,
  lineWidth = "w-20",
}: {
  numerator: ReactNode;
  denominator: ReactNode;
  lineWidth?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <span>{numerator}</span>
      <div className={cn("border-t border-current/70", lineWidth)} />
      <span>{denominator}</span>
    </div>
  );
}

export function ValueFormula({
  metric,
}: {
  metric: { type: StrategyMetric["type"]; period: number | string };
}) {
  const { type, period: n } = metric;

  switch (type) {
    case "SMA":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                (P<sub>1</sub> + P<sub>2</sub> + ... + P<sub>{n}</sub>)
              </>
            }
            denominator={<>{n}</>}
            lineWidth="w-full"
          />
          <span className="text-xs text-muted-foreground text-center">
            P : Closing price
          </span>
        </div>
      );

    case "ROC":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-1">
            <FormulaFraction
              numerator={
                <>
                  (P<sub>t</sub> - P<sub>t-{n}</sub>)
                </>
              }
              denominator={
                <>
                  P<sub>t-{n}</sub>
                </>
              }
              lineWidth="w-20"
            />
            <span>× 100</span>
          </div>
          <span className="text-xs text-muted-foreground text-center">
            P<sub>t</sub> : Closing price
          </span>
          <span className="text-xs text-muted-foreground text-center">
            P<sub>t-{n}</sub> : Price {n} days ago
          </span>
        </div>
      );

    case "VMA":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                (V<sub>1</sub> + V<sub>2</sub> + ... + V<sub>{n}</sub>)
              </>
            }
            denominator={<>{n}</>}
            lineWidth="w-full"
          />
          <span className="text-xs text-muted-foreground text-center">
            V : Traded volume
          </span>
        </div>
      );

    case "ATR":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                (TR<sub>1</sub> + TR<sub>2</sub> + ... + TR<sub>{n}</sub>)
              </>
            }
            denominator={<>{n}</>}
            lineWidth="w-full"
          />
          <span className="text-xs text-muted-foreground text-center">
            TR = max(P<sub>h</sub> - P<sub>l</sub>, |P<sub>h</sub> - P
            <sub>t-1</sub>|, |P<sub>l</sub> - P<sub>t-1</sub>|)
          </span>
          <span className="text-xs text-muted-foreground text-center">
            P<sub>h</sub> : High, P<sub>l</sub> : Low
          </span>
          <span className="text-xs text-muted-foreground text-center">
            P<sub>t-1</sub> : Previous close
          </span>
        </div>
      );

    case "PTH":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-1">
            <FormulaFraction
              numerator={
                <>
                  (P<sub>t</sub> - P<sub>h,{n}</sub>)
                </>
              }
              denominator={
                <>
                  P<sub>h,{n}</sub>
                </>
              }
              lineWidth="w-16"
            />
            <span>× 100</span>
          </div>
          <span className="text-xs text-muted-foreground text-center">
            P<sub>h,{n}</sub> : Highest high
          </span>
          <span className="text-xs text-muted-foreground text-center">
            P<sub>t</sub> : Closing price
          </span>
        </div>
      );

    default:
      return <span className="text-muted-foreground">N/A</span>;
  }
}

export function ScaledValueFormula({
  metric,
}: {
  metric: { type: StrategyMetric["type"]; period: number | string };
}) {
  const { type, period: n } = metric;

  switch (type) {
    case "SMA":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                (P<sub>t</sub> - SMA<sub>{n}</sub>)
              </>
            }
            denominator={
              <>
                SMA<sub>{n}</sub>
              </>
            }
          />
          <span className="text-xs text-muted-foreground">
            P<sub>t</sub> : Closing price
          </span>
        </div>
      );

    case "ROC":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                ROC<sub>{n}</sub>
              </>
            }
            denominator="100"
            lineWidth="w-10"
          />
          <span className="text-xs text-muted-foreground">ROC is in %</span>
        </div>
      );

    case "VMA":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                (V<sub>t</sub> - VMA<sub>{n}</sub>)
              </>
            }
            denominator={
              <>
                VMA<sub>{n}</sub>
              </>
            }
          />
          <span className="text-xs text-muted-foreground text-center">
            V<sub>t</sub> : Last trading day volume
          </span>
        </div>
      );

    case "ATR":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-1">
            <span>-</span>
            <FormulaFraction
              numerator={
                <>
                  ATR<sub>{n}</sub>
                </>
              }
              denominator={
                <>
                  P<sub>t</sub>
                </>
              }
              lineWidth="w-10"
            />
          </div>
          <span className="text-xs text-muted-foreground">
            P<sub>t</sub> : Closing price
          </span>
        </div>
      );

    case "PTH":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-1">
            <span>1 +</span>
            <FormulaFraction
              numerator={
                <>
                  PTH<sub>{n}</sub>
                </>
              }
              denominator="100"
              lineWidth="w-10"
            />
          </div>
          <span className="text-xs text-muted-foreground text-center">
            Clamped 0-1
          </span>
        </div>
      );

    default:
      return <span className="text-muted-foreground">N/A</span>;
  }
}

function RelativeScoreFormula({ metric }: { metric: StrategyMetric }) {
  const { type, period: n } = metric;

  return (
    <div className="flex flex-col items-center gap-2">
      <FormulaFraction
        numerator={
          <>
            {type}
            <sub>{n}</sub>
            <sup>S</sup> - {type}
            <sub>{n}</sub>
            <sup>Smin</sup>
          </>
        }
        denominator={
          <>
            {type}
            <sub>{n}</sub>
            <sup>Smax</sup> - {type}
            <sub>{n}</sub>
            <sup>Smin</sup>
          </>
        }
        lineWidth="w-full"
      />

      <div className="flex flex-col text-xs text-muted-foreground text-center">
        <span>
          {type}
          <sub>{n}</sub>
          <sup>Smin</sup> : Universe min
        </span>
        <span>
          {type}
          <sub>{n}</sub>
          <sup>Smax</sup> : Universe max
        </span>
      </div>
    </div>
  );
}

function WeightCell({ weight }: { weight: number }) {
  const percentage = Math.min(Math.max(Number(weight) || 0, 0), 100);

  return (
    <div className="flex w-[50px] flex-col items-end gap-1.5">
      <span className="text-xs tabular-nums text-muted-foreground">
        {weight.toFixed(2)}%
      </span>

      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-foreground/70 transition-[width] duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
