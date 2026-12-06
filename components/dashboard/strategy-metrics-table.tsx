"use client";

import { useState, type ReactNode } from "react";
import {
  Droplet,
  Gauge,
  TrendingUp,
  TrendingUpDown,
  type LucideIcon,
} from "lucide-react";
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
import type { Strategy, StrategyMetric } from "@/lib/types/strategy";
import { cn } from "@/lib/utils";

const METRIC_NAMES: Record<string, string> = {
  SMA: "Simple Moving Average",
  EMA: "Exponential Moving Average",
  RSI: "Relative Strength Index",
  ROC: "Rate of Change",
  ATR: "Average True Range",
  VMA: "Volume Moving Average",
};

const INTERPRETATIONS: Record<string, string> = {
  SMA: "Prices above the SMA indicate a bullish trend; prices below indicate a bearish trend.",
  EMA: "Tracks trend direction with greater sensitivity to recent price movements.",
  RSI: "Readings above 70 indicate overbought conditions; readings below 30 indicate oversold conditions.",
  ROC: "Positive values indicate upward momentum; negative values indicate downward momentum.",
  ATR: "Higher values indicate greater price volatility; lower values indicate relatively stable prices.",
  VMA: "Higher trading volume relative to its average indicates stronger market participation.",
};

const INDICATOR_ICONS: Record<string, LucideIcon> = {
  Trend: TrendingUp,
  Momentum: Gauge,
  Volume: Droplet,
  Volatility: TrendingUpDown,
};

const columns: ColumnDef<StrategyMetric>[] = [
  {
    accessorKey: "name",
    header: "Metric",
    enableHiding: false,
    cell: ({ row }) => {
      const metric = row.original;
      const [name, subscript] = metric.name.split("_");
      const IndicatorIcon = INDICATOR_ICONS[metric.indicator];

      return (
        <div className="flex flex-col justify-center gap-1.5 pl-2 max-w-[400px]">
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
          <span className="text-xs text-wrap pt-2">
            {INTERPRETATIONS[metric.type]}
          </span>
        </div>
      );
    },
  },
  {
    id: "normalization",
    accessorKey: "normalization",
    meta: { className: "hidden md:table-cell" },
    header: "Normalization Formula",
    cell: ({ row }) => (
      <div className="w-[175px] p-4">
        <NormalizationFormula metric={row.original} />
      </div>
    ),
  },
  {
    id: "zNormalization",
    accessorKey: "zNormalization",
    meta: { className: "hidden md:table-cell" },
    header: "Z-Score Normalization",
    cell: ({ row }) => (
      <div className="w-[250px] p-4">
        <ZScoreFormula metric={row.original} />
      </div>
    ),
  },
];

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

function NormalizationFormula({ metric }: { metric: StrategyMetric }) {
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
            P<sub>t</sub> : Last Traded Price (LTP)
          </span>
        </div>
      );

    case "EMA":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                (P<sub>t</sub> - EMA<sub>{n}</sub>)
              </>
            }
            denominator={
              <>
                EMA<sub>{n}</sub>
              </>
            }
          />
          <span className="text-xs text-muted-foreground">
            P<sub>t</sub> : Last Traded Price (LTP)
          </span>
        </div>
      );

    case "RSI":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                RSI<sub>{n}</sub>
              </>
            }
            denominator="100"
            lineWidth="w-10"
          />
          <span className="text-xs text-muted-foreground text-center">
            (70 - RSI<sub>{n}</sub>) if RSI<sub>{n}</sub> {">"} 70; (RSI
            <sub>{n}</sub> - 30) if RSI<sub>{n}</sub> {"<"} 30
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
          <span className="text-xs text-muted-foreground">
            Normalize P/L % as (-1, 1)
          </span>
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
            V<sub>t</sub> : Total volume on the last trading day
          </span>
        </div>
      );

    case "ATR":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                - ATR<sub>{n}</sub>
              </>
            }
            denominator={
              <>
                P<sub>t</sub>
              </>
            }
            lineWidth="w-10"
          />
          <span className="text-xs text-muted-foreground">
            P<sub>t</sub> : Last Traded Price (LTP)
          </span>
        </div>
      );

    default:
      return <span className="text-muted-foreground">N/A</span>;
  }
}

function ZScoreFormula({ metric }: { metric: StrategyMetric }) {
  const { type, period: n } = metric;

  return (
    <div className="flex flex-col items-center gap-2">
      <FormulaFraction
        numerator={
          <>
            {type}
            <sub>{n}</sub> - {type}
            <sub>{n}</sub>
            <sup>zmax</sup>
          </>
        }
        denominator={
          <>
            {type}
            <sub>{n}</sub>
            <sup>zmax</sup> - {type}
            <sub>{n}</sub>
            <sup>zmin</sup>
          </>
        }
        lineWidth="w-full"
      />

      <div className="flex flex-col text-xs text-muted-foreground">
        <span>
          {type}
          <sub>{n}</sub>
          <sup>zmax</sup> - max(stock universe)
        </span>
        <span>
          {type}
          <sub>{n}</sub>
          <sup>zmin</sup> - min(stock universe)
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
