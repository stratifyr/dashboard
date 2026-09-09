"use client";

import { useState } from "react";
import { IconChevronDown } from "@tabler/icons-react";
import {
  Droplet,
  Eye,
  Gauge,
  Plus,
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

import { formatVolume } from "@/lib/utils";
import { useColumnVisibility } from "@/lib/hooks/use-column-visiblity";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TableColumnSelect } from "@/components/TableColumnSelect";
import { TableColumnSort } from "@/components/TableColumnSort";
import { DataTable } from "@/components/DataTable";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { UniverseForm } from "@/components/dashboard/universe-form";
import { User } from "@/lib/types/user";
import { Metric } from "@/lib/types/metric";
import { Security } from "@/lib/types/security";
import { Checkbox } from "@/components/ui/checkbox";
import * as React from "react";

type SecuritiesTableProps = {
  data: Security[];
  metrics: Metric[];
  user: User;
};

export function SecuritiesTable({ data, metrics, user }: SecuritiesTableProps) {
  const [showDetails, setShowDetails] = useState(true);

  const metricColumns = (
    metrics: Metric[],
    showDetails: boolean,
  ): ColumnDef<Security>[] =>
    metrics.map((metric) => ({
      accessorKey: metric.name,
      header: () => {
        const [name, subscript] = metric.name.split("_");

        return (
          <div className="flex justify-left gap-2 pl-3">
            <span>
              {name}
              <sub>{subscript}</sub>
            </span>
            <Badge className="p-1" variant="outline">
              {metric.indicator == "Trend" ? (
                <TrendingUp className="size-3" />
              ) : metric.indicator == "Momentum" ? (
                <Gauge className="size-3" />
              ) : metric.indicator == "Volume" ? (
                <Droplet className="size-3" />
              ) : metric.indicator == "Volatility" ? (
                <TrendingUpDown className="size-3" />
              ) : (
                <span />
              )}
            </Badge>
          </div>
        );
      },
      cell: ({ row }) => {
        if (!row.original.marketData) {
          return <Label className="text-muted-foreground">-</Label>;
        }

        const metricData = row.original.marketData.metrics.find(
          (m) => m.name === metric.name,
        );

        if (!metricData) {
          return <Label className="text-muted-foreground">-</Label>;
        }

        const { type, value, normalizedValue } = metricData;

        const numValue = Number(value);

        let colorClass = "text-foreground";
        let formattedValue: string;

        if (type == "SMA" || type == "EMA") {
          colorClass =
            Number(row.original.ltp) > numValue ? "text-profit" : "text-loss";
          formattedValue = new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
          }).format(numValue);
        } else if (type === "ROC") {
          formattedValue = `${numValue > 0 ? "+" : ""}${numValue.toFixed(2)}%`;
          colorClass = numValue > 0 ? "text-profit" : "text-loss";
        } else if (type === "RSI") {
          formattedValue = `${numValue.toFixed(2)}`;
          colorClass = "text-profit";
          if (numValue > 70 || numValue < 30) {
            colorClass = "text-loss";
          }
        } else if (type === "VMA") {
          formattedValue = formatVolume(numValue);
          colorClass =
            Number(row.original.marketData.volume) > numValue
              ? "text-profit"
              : "text-loss";
        } else {
          formattedValue = new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
          }).format(numValue);
        }

        return (
          <div className="flex flex-col gap-2 pl-4">
            <Label className={colorClass}>{formattedValue}</Label>
            {showDetails && (
              <Badge variant="ghost" className={colorClass}>
                {normalizedValue.toFixed(2)}
              </Badge>
            )}
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const metricA =
          rowA.original.marketData &&
          rowA.original.marketData.metrics.find((m) => m.name === metric.name);
        const metricB =
          rowB.original.marketData &&
          rowB.original.marketData.metrics.find((m) => m.name === metric.name);

        return (
          Number(metricA?.normalizedValue) - Number(metricB?.normalizedValue)
        );
      },
      enableHiding: true,
      enableSorting: true,
    }));
  const allColumns: ColumnDef<Security>[] = [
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
      accessorKey: "symbol",
      header: () => <span className="pl-15">Name</span>,
      cell: ({ row }) => (
        <div className="flex flex-row items-center">
          {showDetails && (
            <Avatar className="hidden sm:block mx-3">
              <AvatarImage
                src={`/securities/${row.original.symbol}.svg`}
                alt={row.original.name}
              />
              <AvatarFallback className="rounded-lg">
                {row.original.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          )}

          <div className="flex flex-col gap-2 sm:pl-2">
            <div className="flex flex-col sm:flex-row gap-1 sm:gap-1 items-start">
              <div className="flex flex-row gap-2 items-center text-left">
                <Label>{row.original.symbol}</Label>
              </div>
            </div>
            {showDetails && (
              <Label className="text-muted-foreground max-w-[250px] truncate block">
                {row.original.name}
              </Label>
            )}
          </div>
        </div>
      ),
      enableHiding: false,
      enableSorting: true,
    },
    {
      accessorKey: "industry",
      header: ({ column }) => {
        const uniqueIndustries = Array.from(
          new Set(column.getFacetedUniqueValues().keys()),
        ).sort();

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                Industry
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
        <Badge variant="outline" className="text-muted-foreground px-1.5">
          {row.original.industry}
        </Badge>
      ),
      filterFn: (row, columnId, filterValue) => {
        return row.getValue(columnId) === filterValue;
      },
      enableSorting: false,
    },
    {
      accessorKey: "marketCap",
      header: "Market Cap (₹ Cr)",
      cell: ({ row }) => {
        const ltp = Number(row.original.ltp) || 0;
        const freeFloatShares = Number(row.original.freeFloatShares) || 0;
        const volume = Number(row.original.volume) || 0;

        const marketCap = ltp * freeFloatShares;
        const marketCapCrores = marketCap / 1e7;

        const turnover = ltp * volume;
        const turnoverCrores = turnover / 1e7;

        const formattedMarketCap = new Intl.NumberFormat("en-IN", {
          maximumFractionDigits: 0,
        }).format(marketCapCrores);

        const formattedTurnover = new Intl.NumberFormat("en-IN", {
          maximumFractionDigits: 2,
        }).format(turnoverCrores);

        return (
          <div className="flex gap-2 pl-3 items-center">
            <div>
              <div className="flex flex-col items-center gap-2">
                {marketCap > 0 ? (
                  <Label>₹{formattedMarketCap}</Label>
                ) : (
                  <Label>N/A</Label>
                )}

                {showDetails && (
                  <Badge variant="ghost" className="pl-2 text-muted-foreground">
                    Turnover:{" "}
                    {turnover > 0 ? (
                      <Label>₹{formattedTurnover}</Label>
                    ) : (
                      <Label>N/A</Label>
                    )}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        );
      },

      sortingFn: (rowA, rowB) => {
        const marketCapA =
          (Number(rowA.original.ltp) || 0) *
          (Number(rowA.original.freeFloatShares) || 0);

        const marketCapB =
          (Number(rowB.original.ltp) || 0) *
          (Number(rowB.original.freeFloatShares) || 0);

        return marketCapA - marketCapB;
      },

      enableSorting: true,
      enableHiding: false,
    },
    {
      accessorKey: "LTP",
      header: "LTP",
      cell: ({ row }) => {
        const ltp = parseFloat(row.original.ltp);
        const prevClose = parseFloat(row.original.previousClose);

        const formattedPrice = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(ltp);

        const percentChange = ((ltp - prevClose) / prevClose) * 100;

        const formattedChange =
          prevClose > 0
            ? `${percentChange >= 0 ? "+" : ""}${percentChange.toFixed(2)}%`
            : "N/A";

        return (
          <div className="flex flex-col gap-2">
            <Label
              className={
                percentChange
                  ? percentChange >= 0
                    ? "text-profit"
                    : "text-loss"
                  : ""
              }
            >
              {formattedPrice}
            </Label>
            {showDetails && (
              <Badge
                className={
                  percentChange
                    ? percentChange >= 0
                      ? "text-profit"
                      : "text-loss"
                    : ""
                }
                variant="ghost"
              >
                {formattedChange}
              </Badge>
            )}
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const ltpA = parseFloat(rowA.original.ltp);
        const prevCloseA = parseFloat(rowA.original.previousClose);
        const ltpB = parseFloat(rowB.original.ltp);
        const prevCloseB = parseFloat(rowB.original.previousClose);

        const percentChangeA =
          prevCloseA > 0 ? ((ltpA - prevCloseA) / prevCloseA) * 100 : 0;
        const percentChangeB =
          prevCloseB > 0 ? ((ltpB - prevCloseB) / prevCloseB) * 100 : 0;

        return percentChangeA - percentChangeB;
      },
      enableSorting: true,
      enableHiding: false,
    },
    ...metricColumns(metrics, showDetails),
  ];

  const columns =
    user.role == "SUPER_ADMIN"
      ? allColumns
      : allColumns.filter((c) => c.id != "select");
  const [sorting, setSorting] = useState<SortingState>([
    { id: "LTP", desc: true },
  ]);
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
  metrics.forEach((metric) => (hiddenColumns[metric.name] = false));
  const [columnVisibility, setColumnVisibility] = useColumnVisibility(
    "securities",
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

  const selectedSecurities = table
    .getSelectedRowModel()
    .rows.map((row) => row.original);

  return (
    <>
      <Tabs defaultValue="outline" className="w-full h-full">
        <div className="flex flex-col h-[calc(100vh-55px)] px-4">
          <div className="flex items-center justify-between pb-4">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px]"
            />
            {selectedSecurities.length > 0 ? (
              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <Button>
                    <Plus />
                    New Universe
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader className="pb-0">
                    <SheetTitle>Create Stock Universe</SheetTitle>
                  </SheetHeader>
                  <div className="px-4 py-0">
                    <UniverseForm
                      securities={selectedSecurities}
                      onSuccess={() => {
                        setSheetOpen(false);
                      }}
                    />
                  </div>
                </SheetContent>
              </Sheet>
            ) : (
              <div className="flex flex-row gap-1">
                <TableColumnSort table={table} />
                <TableColumnSelect table={table} />
                <Button
                  variant="outline"
                  onClick={() => setShowDetails(!showDetails)}
                >
                  <Eye />
                </Button>
              </div>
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
