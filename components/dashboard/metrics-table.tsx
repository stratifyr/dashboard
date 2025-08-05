"use client";

import * as React from "react";
import { IconChevronDown } from "@tabler/icons-react";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Droplet, Gauge, Plus, TrendingUp, TrendingUpDown } from "lucide-react";
import { useMemo, useState } from "react";
import { Metric } from "@/lib/types/metric";
import { TableColumnSelect } from "@/components/TableColumnSelect";
import { DataTable } from "@/components/DataTable";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useColumnVisibility } from "@/lib/hooks/use-column-visiblity";
import { StrategyForm } from "@/components/dashboard/strategy-form";
import { User } from "@/lib/types/user";

type MetricsTableProps = {
  data: Metric[];
  user: User;
};

export function MetricsTable({ data, user }: MetricsTableProps) {
  const allColumns: ColumnDef<Metric>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) =>
              table.toggleAllPageRowsSelected(!!value)
            }
            aria-label="Select all"
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
          />
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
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
                {row.original.indicator == "Trend" ? (
                  <TrendingUp className="size-3" />
                ) : row.original.indicator == "Momentum" ? (
                  <Gauge className="size-3" />
                ) : row.original.indicator == "Volume" ? (
                  <Droplet className="size-3" />
                ) : row.original.indicator == "Volatility" ? (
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
      accessorKey: "normalization",
      header: () => <span>Normalization</span>,
      cell: ({ row }) => {
        const n = row.original.period;

        return (
          <div className="w-[150px]">
            {row.original.type == "SMA" ? (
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
            ) : row.original.type == "EMA" ? (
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
            ) : row.original.type == "RSI" ? (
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
            ) : row.original.type == "ROC" ? (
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
            ) : row.original.type == "VMA" ? (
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
            ) : row.original.type == "ATR" ? (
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
      accessorKey: "interpretation",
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
    {
      accessorKey: "indicator",
      header: ({ column }) => {
        const uniqueIndustries = Array.from(
          new Set(column.getFacetedUniqueValues().keys()),
        ).sort();

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                Indicator
                <IconChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-70">
              <DropdownMenuCheckboxItem
                key="all"
                checked={!column.getFilterValue()}
                onCheckedChange={() => column.setFilterValue(undefined)}
              >
                All
              </DropdownMenuCheckboxItem>
              {uniqueIndustries.map((industry) => (
                <DropdownMenuCheckboxItem
                  key={industry}
                  checked={column.getFilterValue() === industry}
                  onCheckedChange={(checked) =>
                    column.setFilterValue(checked ? industry : undefined)
                  }
                >
                  <Badge
                    variant="outline"
                    className="text-muted-foreground px-1.5"
                  >
                    {industry}
                  </Badge>
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
      cell: ({ row }) => (
        <div className="pl-4">
          <Badge variant="outline" className="text-muted-foreground">
            {row.original.indicator}
          </Badge>
        </div>
      ),
      filterFn: (row, columnId, filterValue) => {
        return row.getValue(columnId) === filterValue;
      },
    },
  ];
  const columns =
    user.role == "ADMIN"
      ? allColumns
      : allColumns.filter((c) => c.id != "select");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: data.length,
  });
  const hiddenColumns: VisibilityState = {
    isin: false,
    ohlc: false,
    volume: false,
  };
  const [columnVisibility, setColumnVisibility] = useColumnVisibility(
    "metrics",
    hiddenColumns,
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  const table = useReactTable({
    data,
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

  const selectedMetrics = useMemo(
    () => table.getSelectedRowModel().rows.map((row) => row.original),
    [table, rowSelection],
  );

  return (
    <>
      <Tabs defaultValue="outline" className="w-full h-full">
        <div className="flex flex-col h-[calc(100vh-55px)] px-4 lg:px-6">
          <div className="flex items-center justify-between pb-4">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px]"
            />
            {selectedMetrics.length > 0 ? (
              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <Button>
                    <Plus />
                    New Strategy
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader className="pb-0">
                    <SheetTitle>Create Strategy</SheetTitle>
                  </SheetHeader>
                  <div className="px-4 py-0">
                    <StrategyForm
                      metrics={selectedMetrics}
                      onSuccess={() => {
                        setSheetOpen(false);
                      }}
                    />
                  </div>
                </SheetContent>
              </Sheet>
            ) : (
              <TableColumnSelect table={table} />
            )}
          </div>
          <TabsContent
            value="outline"
            className="flex flex-col gap-4 h-full min-h-0"
          >
            <DataTable
              data={data}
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
