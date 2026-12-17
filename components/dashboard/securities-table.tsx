"use client";

import { useMemo, useState } from "react";
import {
  Box,
  Droplet,
  Gauge,
  TrendingUp,
  TrendingUpDown,
  XIcon,
} from "lucide-react";
import {
  ColumnDef,
  ColumnFiltersState,
  VisibilityState,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  SortingState,
} from "@tanstack/react-table";

import { formatCurrency, formatVolume } from "@/lib/utils";
import { useColumnVisibility } from "@/lib/hooks/use-column-visibility";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TableColumnSelect } from "@/components/TableColumnSelect";
import { TableColumnSort } from "@/components/TableColumnSort";
import { DataTable } from "@/components/DataTable";
import { SecuritiesMovers } from "@/components/dashboard/securities-movers";
import { IndexSelector } from "@/components/dashboard/index-selector";
import { Metric } from "@/lib/types/metric";
import { Security, SecurityHolding } from "@/lib/types/security";
import type { Index } from "@/lib/types";
import * as React from "react";

type SecuritiesTableProps = {
  data: Security[];
  metrics: Metric[];
  holdings: SecurityHolding[];
  indices: Index[];
};

export function SecuritiesTable({
  data,
  metrics,
  holdings,
  indices,
}: SecuritiesTableProps) {
  const holdingsBySymbol = useMemo(
    () => new Map(holdings.map((holding) => [holding.symbol, holding])),
    [holdings],
  );

  const [selectedIndex, setSelectedIndex] = useState<Index | undefined>(
    () => indices.find((index) => index.name === "NIFTY 50") ?? indices[0],
  );

  const tableData = useMemo(() => {
    if (!selectedIndex) {
      return data;
    }

    const constituents = new Set(
      selectedIndex.constituents.map((constituent) => constituent.securityId),
    );

    return data.filter((security) => constituents.has(security.id));
  }, [data, selectedIndex]);

  const metricColumns = (metrics: Metric[]): ColumnDef<Security>[] =>
    metrics.map((metric) => ({
      accessorKey: metric.name,
      meta: { className: "hidden md:table-cell" },
      header: () => {
        const [name, subscript] = metric.name.split("_");

        return (
          <div className="flex justify-left gap-2 pl-3">
            <span>
              {name}
              <sub>{subscript}</sub>
            </span>
            <Badge className="p-1" variant="outline">
              {metric.indicator === "Trend" ? (
                <TrendingUp className="size-3" />
              ) : metric.indicator === "Momentum" ? (
                <Gauge className="size-3" />
              ) : metric.indicator === "Volume" ? (
                <Droplet className="size-3" />
              ) : metric.indicator === "Volatility" ? (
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

        if (type === "SMA") {
          colorClass =
            Number(row.original.ltp) > numValue ? "text-profit" : "text-loss";
          formattedValue = formatCurrency(numValue, row.original.currency);
        } else if (type === "ROC") {
          formattedValue = `${numValue > 0 ? "+" : ""}${numValue.toFixed(2)}%`;
          colorClass = numValue > 0 ? "text-profit" : "text-loss";
        } else if (type === "VMA") {
          formattedValue = formatVolume(numValue);
          colorClass =
            Number(row.original.marketData.volume) > numValue
              ? "text-profit"
              : "text-loss";
        } else if (type === "PTH") {
          formattedValue = `${numValue > 0 ? "+" : ""}${numValue.toFixed(2)}%`;
        } else {
          formattedValue = formatCurrency(numValue, row.original.currency);
        }

        return (
          <div className="flex flex-col gap-2 pl-4">
            <Label className={colorClass}>{formattedValue}</Label>
            <Badge variant="ghost" className={colorClass}>
              {normalizedValue.toFixed(2)}
            </Badge>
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
      accessorKey: "symbol",
      header: () => <span className="pl-15">Name</span>,
      cell: ({ row }) => (
        <div className="flex flex-row items-center">
          <Avatar className="hidden sm:block mx-3">
            <AvatarImage
              src={`/securities/${row.original.symbol}.svg`}
              alt={row.original.name}
            />
            <AvatarFallback className="rounded-lg">
              {row.original.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="flex flex-col gap-2 sm:pl-2">
            <div className="flex flex-col sm:flex-row gap-1 sm:gap-1 items-start">
              <div className="flex flex-row gap-2 items-center text-left">
                <Label>{row.original.symbol}</Label>
                {(() => {
                  const holding = holdingsBySymbol.get(row.original.symbol);

                  return (
                    holding && (
                      <Badge variant="ghost" className="text-left">
                        <Box />
                        {holding.quantity}
                        <XIcon />
                        {formatCurrency(holding.averagePrice, holding.currency)}
                      </Badge>
                    )
                  );
                })()}
              </div>
            </div>
            <Label className="text-muted-foreground max-w-[250px] truncate block">
              {row.original.name}
            </Label>
          </div>
        </div>
      ),
      enableHiding: false,
      enableSorting: true,
    },
    {
      accessorKey: "industry",
      meta: { className: "hidden md:table-cell" },
      header: "Industry",
      cell: ({ row }) => (
        <Badge variant="outline" className="text-muted-foreground px-1.5">
          {row.original.industry}
        </Badge>
      ),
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

                <Badge variant="ghost" className="pl-2 text-muted-foreground">
                  Turnover:{" "}
                  {turnover > 0 ? (
                    <Label>₹{formattedTurnover}</Label>
                  ) : (
                    <Label>N/A</Label>
                  )}
                </Badge>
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

        const formattedPrice = formatCurrency(ltp, row.original.currency);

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
    ...metricColumns(metrics),
  ];

  const columns = allColumns;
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
  metrics.forEach((metric) => (hiddenColumns[metric.name] = false));
  const [columnVisibility, setColumnVisibility] = useColumnVisibility(
    "securities",
    hiddenColumns,
  );
  const table = useReactTable({
    data: tableData,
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
        <div className="flex flex-col h-auto md:h-[calc(100dvh-55px)] px-4">
          <SecuritiesMovers data={tableData} holdings={holdings} />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-5 pb-2 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px] justify-self-start"
            />
            <IndexSelector
              indices={indices}
              selectedIndex={selectedIndex}
              onSelect={setSelectedIndex}
              align="center"
              className="sm:justify-center"
            />
            <div className="flex flex-row gap-1 justify-self-end">
              <TableColumnSort table={table} />
              <TableColumnSelect table={table} />
            </div>
          </div>
          <TabsContent
            value="outline"
            className="flex flex-col gap-4 h-full min-h-0"
          >
            <DataTable
              data={tableData}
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
