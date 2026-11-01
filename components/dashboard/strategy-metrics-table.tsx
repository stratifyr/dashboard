"use client";

import { useState } from "react";
import {
  Droplet,
  Gauge,
  Pencil,
  TrendingUp,
  TrendingUpDown,
} from "lucide-react";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import { useColumnVisibility } from "@/lib/hooks/use-column-visibility";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { TableColumnSelect } from "@/components/TableColumnSelect";
import { DataTable } from "@/components/DataTable";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UpdateStrategyForm } from "@/components/dashboard/strategy-update-form";
import { Metric } from "@/lib/types/metric";
import { Strategy, StrategyMetric } from "@/lib/types/strategy";
import { cn } from "@/lib/utils";

type PortfolioMetricsTableProps = {
  strategy: Strategy;
  metrics: Metric[];
};

export function PortfolioMetricsTable({
  strategy,
  metrics,
}: PortfolioMetricsTableProps) {
  const columns: ColumnDef<StrategyMetric>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => {
        const { type, period } = row.original;
        const typeMap: Record<any, string> = {
          SMA: "Simple Moving Average",
          EMA: "Exponential Moving Average",
          RSI: "Relative Strength Index",
          ROC: "Rate of Change",
          ATR: "Average True Range",
          VMA: "Volume Moving Average",
        };

        const explanation = `${typeMap[type] || type} for last ${period} trading days`;
        const [name, subscript] = row.original.name.split("_");

        return (
          <div className="flex flex-col gap-2 pl-2 justify-center">
            <div className="flex flex-row gap-2">
              <span>
                {name}
                <sub>{subscript}</sub>
              </span>
              <Badge
                className="py-0 text-xs text-muted-foreground items-center"
                variant="outline"
              >
                {row.original.indicator}
                {row.original.indicator === "Trend" ? (
                  <TrendingUp className="size-3" />
                ) : row.original.indicator === "Momentum" ? (
                  <Gauge className="size-3" />
                ) : row.original.indicator === "Volume" ? (
                  <Droplet className="size-3" />
                ) : row.original.indicator === "Volatility" ? (
                  <TrendingUpDown className="size-3" />
                ) : (
                  <span />
                )}
              </Badge>
            </div>
            <span className="text-xs text-muted-foreground">{explanation}</span>
          </div>
        );
      },
      enableHiding: false,
    },
    {
      accessorKey: "weight",
      header: "Weight",
      cell: ({ row }) => (
        <span className="flex justify-end max-w-[65px]">
          {row.original.weight.toFixed(2)} %
        </span>
      ),
      enableHiding: true,
      sortingFn: (rowA, rowB) => {
        return Number(rowA.original.weight) - Number(rowB.original.weight);
      },
    },
    {
      accessorKey: "normalization",
      meta: { className: "hidden md:table-cell" },
      header: () => <span>Normalization</span>,
      cell: ({ row }) => {
        const n = row.original.period;

        return (
          <div className="w-[175px]">
            {row.original.type === "SMA" ? (
              <div className="flex flex-col gap-1 items-center">
                <div className="flex flex-col gap-1 items-center">
                  <span>
                    (P<sub>t</sub> - SMA<sub>{n}</sub>)
                  </span>
                  <div className="border-t-1 w-20"></div>
                  <span>
                    SMA<sub>{n}</sub>
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  P<sub>t</sub> : Last Traded Price (LTP){" "}
                </span>
              </div>
            ) : row.original.type === "EMA" ? (
              <div className="flex flex-col gap-1 items-center">
                <div className="flex flex-col gap-1 items-center">
                  <span>
                    (P<sub>t</sub> - EMA<sub>{n}</sub>)
                  </span>
                  <div className="border-t-1 w-20"></div>
                  <span>
                    EMA<sub>{n}</sub>
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  P<sub>t</sub> : Last Traded Price (LTP){" "}
                </span>
              </div>
            ) : row.original.type === "RSI" ? (
              <div className="flex flex-col gap-1 items-center">
                <div className="flex flex-col gap-1 items-center">
                  <span>
                    RSI<sub>{n}</sub>
                  </span>
                  <div className="border-t-1 w-10"></div>
                  <span>100</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  (70 - RSI<sub>{n}</sub>) if RSI<sub>{n}</sub> {`>`} 70; (RSI
                  <sub>{n}</sub> - 30) if RSI<sub>{n}</sub> {`<`}30
                </span>
              </div>
            ) : row.original.type === "ROC" ? (
              <div className="flex flex-col gap-1 items-center">
                <div className="flex flex-col gap-1 items-center">
                  <span>
                    ROC<sub>{n}</sub>
                  </span>
                  <div className="border-t-1 w-10"></div>
                  <span>100</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  Normalize P/L % as (-1, 1)
                </span>
              </div>
            ) : row.original.type === "VMA" ? (
              <div className="flex flex-col gap-1 items-center">
                <div className="flex flex-col gap-1 items-center">
                  <span>
                    (V<sub>t</sub> - VMA<sub>{n}</sub>)
                  </span>
                  <div className="border-t-1 w-20"></div>
                  <span>
                    VMA<sub>{n}</sub>
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  V<sub>t</sub> : Total volume on the last trading day{" "}
                </span>
              </div>
            ) : row.original.type === "ATR" ? (
              <div className="flex flex-col gap-1 items-center">
                <div className="flex flex-col gap-1 items-center">
                  <span>
                    - ATR<sub>{n}</sub>
                  </span>
                  <div className="border-t-1 w-10"></div>
                  <span>
                    P<sub>t</sub>
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  P<sub>t</sub> : Last Traded Price (LTP){" "}
                </span>
              </div>
            ) : (
              "N/A"
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "zNormalization",
      meta: { className: "hidden md:table-cell" },
      header: () => <span>ZNormalization</span>,
      cell: ({ row }) => {
        const n = row.original.period;
        const type = row.original.type;

        return (
          <div className="flex flex-col gap-1 items-center w-[200px]">
            <div className="flex flex-col gap-1">
              <span>
                {type}
                <sub>{n}</sub> - {type}
                <sub>{n}</sub>
                <sup>zmax</sup>
              </span>
              <div className="border-t-1"></div>
              <span>
                {type}
                <sub>{n}</sub>
                <sup>zmax</sup> - {type}
                <sub>{n}</sub>
                <sup>zmin</sup>
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground pt-1">
                {type}
                <sub>{n}</sub>
                <sup>zmax</sup> - max(stock universe)
              </span>
              <span className="text-xs text-muted-foreground">
                {type}
                <sub>{n}</sub>
                <sup>zmin</sup> - min(stock universe)
              </span>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "interpretation",
      meta: { className: "hidden md:table-cell" },
      header: "Interpretation",
      cell: ({ row }) => {
        const { type } = row.original;

        const interpretations = {
          SMA: "If the price is below the SMA, it may signal a bearish trend; if the price is above, it may indicate a bullish trend.",
          EMA: "Similar to SMA, the EMA suggests a bearish trend when prices are below and a bullish trend when prices are above. It reacts faster to recent price changes.",
          RSI: "RSI above 70 often signals overbought conditions, suggesting a potential price correction. RSI below 30 indicates oversold conditions, suggesting a potential price rebound.",
          ROC: "A positive Rate of Change indicates increasing upward momentum, while a negative Rate of Change reflects increasing downward momentum.",
          ATR: "Higher Average True Range values signify increased market volatility, whereas lower values suggest a more stable market.",
          VMA: "A rising Volume Moving Average indicates strong participation in the price movement, potentially reinforcing the trend.",
        };

        const interpretation = interpretations[type] || "Not applicable.";

        return (
          <Label className="w-[150px] text-xs text-muted-foreground text-wrap">
            {interpretation}
          </Label>
        );
      },
    },
  ];
  const [sorting, setSorting] = useState<SortingState>([
    { id: "weight", desc: true },
  ]);
  const [rowSelection, setRowSelection] = useState({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: strategy.strategyMetrics.length,
  });
  const hiddenColumns: VisibilityState = {};
  const [columnVisibility, setColumnVisibility] = useColumnVisibility(
    "strategy-metrics",
    hiddenColumns,
  );
  const [editStrategyDialogOpen, setEditStrategyDialogOpen] = useState(false);
  const table = useReactTable({
    data: strategy.strategyMetrics,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    getRowId: (row) => row.id.toString(),
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  });

  return (
    <>
      <Tabs defaultValue="outline" className="w-full h-full">
        <div className="flex flex-col h-auto md:h-[calc(100dvh-109px)]">
          <div className="flex items-center justify-between pb-2 gap-1">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px]"
            />
            <div className="flex flex-row gap-1">
              <Dialog
                open={editStrategyDialogOpen}
                onOpenChange={setEditStrategyDialogOpen}
              >
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      strategy.name === "Random Strategy" &&
                        "animate-pulse border text-loss",
                    )}
                  >
                    <Pencil />
                    Edit Strategy
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] sm:rounded-lg max-h-[calc(100dvh-2rem)] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Edit Strategy</DialogTitle>
                  </DialogHeader>
                  <UpdateStrategyForm
                    strategy={strategy}
                    metrics={metrics}
                    onSuccess={() => {
                      setEditStrategyDialogOpen(false);
                    }}
                  />
                </DialogContent>
              </Dialog>
              <TableColumnSelect table={table} />
            </div>
          </div>
          <TabsContent
            value="outline"
            className="flex flex-col gap-4 h-full min-h-0"
          >
            <DataTable
              data={strategy.strategyMetrics}
              table={table}
              columns={columns}
              skipPagination={true}
            />
          </TabsContent>
        </div>
      </Tabs>
    </>
  );
}
