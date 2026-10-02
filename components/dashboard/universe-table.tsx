"use client";

import { useState } from "react";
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
import { IconChevronDown } from "@tabler/icons-react";
import {
  Box,
  CircleX,
  Droplet,
  Eye,
  Gauge,
  TrendingUp,
  TrendingUpDown,
  XIcon,
} from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { DialogHeader } from "next/dist/client/components/react-dev-overlay/ui/components/dialog";

import { formatVolume } from "@/lib/utils";
import { useColumnVisibility } from "@/lib/hooks/use-column-visibility";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TableColumnSelect } from "@/components/TableColumnSelect";
import { TableColumnSort } from "@/components/TableColumnSort";
import { DataTable } from "@/components/DataTable";
import { UniverseSecurityDeleteForm } from "@/components/dashboard/universe-delete-security-form";
import { UniverseAddSecurityCombobox } from "@/components/dashboard/universe-add-security-combobox";
import { UniverseSecurity } from "@/lib/types/universe-security";
import { Security } from "@/lib/types/security";
import { RankBadge } from "@/components/dashboard/rank-badge";

import { Metric } from "@/lib/types/metric";
import { Strategy } from "@/lib/types/strategy";
import { Universe } from "@/lib/types/universe";

type UniverseTableProps = {
  universe: Universe;
  strategy: Strategy;
  securities: Security[];
};

export function UniverseTable({
  universe,
  strategy,
  securities,
}: UniverseTableProps) {
  const [showDetails, setShowDetails] = useState(true);

  const metricColumns = (
    metrics: Metric[],
    showDetails: boolean,
  ): ColumnDef<UniverseSecurity>[] =>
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
        if (!row.original.metrics) {
          return <Label className="text-muted-foreground">-</Label>;
        }

        const metricData = row.original.metrics.find(
          (m) => m.name === metric.name,
        );

        if (!metricData) {
          return <Label className="text-muted-foreground">-</Label>;
        }

        const { type, value, zNormalizedValue, weight } = metricData;

        const numValue = Number(value);

        let colorClass = "text-foreground";
        let formattedValue: string;

        if (type === "SMA" || type === "EMA") {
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
          const volumeMetric = row.original.metrics?.find(
            (m) => m.type === "VOLUME",
          );
          colorClass =
            volumeMetric && Number(volumeMetric.value) > numValue
              ? "text-profit"
              : "text-loss";
        } else {
          formattedValue = new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
          }).format(numValue);
        }

        const formattedWeight = (weight / 100).toFixed(2);
        const formattedZNormalizedValue = zNormalizedValue.toFixed(2);

        return (
          <div className="flex flex-col gap-2 pl-4">
            <Label className={colorClass}>{formattedValue}</Label>
            {showDetails && (
              <Badge variant="ghost" className={colorClass}>
                {formattedWeight} x {formattedZNormalizedValue}
              </Badge>
            )}
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const metricA =
          rowA.original.metrics &&
          rowA.original.metrics.find((m) => m.name === metric.name);
        const metricB =
          rowB.original.metrics &&
          rowB.original.metrics.find((m) => m.name === metric.name);

        return (
          Number(metricA?.zNormalizedValue) - Number(metricB?.zNormalizedValue)
        );
      },
      enableHiding: true,
      enableSorting: true,
    }));
  const columns: ColumnDef<UniverseSecurity>[] = [
    {
      accessorKey: "Rank",
      header: () => (
        <span className="justify-center items-center px-2">Rank</span>
      ),
      cell: ({ row }) => {
        return (
          <div className="flex flex-col items-center gap-2">
            <Badge
              variant="outline"
              className={`
                    rounded-full w-[30px] font-semibold
                      ${
                        row.original.zRank <= strategy.noOfHoldings
                          ? "bg-green-50 text-profit"
                          : row.original.zRank <=
                              Math.floor(universe.universeSecurities.length / 5)
                            ? "bg-yellow-50 text-yellow-700"
                            : "bg-red-50 text-loss"
                      }`}
            >
              {row.original.zRank}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {row.original.zScore}
            </span>
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const rankA = rowA.original.zRank;
        const rankB = rowB.original.zRank;

        return rankA - rankB;
      },
      enableHiding: false,
    },
    {
      accessorKey: "symbol",
      header: () => <span className="pl-15">Name</span>,
      cell: ({ row }) => {
        const portfolioSecurity = universe.universeSecurities.find(
          (s) => s.securityId === row.original.securityId && s.quantity != null,
        );

        if (portfolioSecurity) {
          row.toggleSelected(true);
        }

        return (
          <div className="flex flex-row items-center">
            {showDetails && (
              <Avatar className="hidden sm:block sm:ml-3 sm:mr-1">
                <AvatarImage
                  src={`/securities/${row.original.symbol}.svg`}
                  alt={row.original.image}
                />
                <AvatarFallback className="rounded-lg">
                  {row.original.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            )}
            <div className="flex flex-col gap-2 sm:pl-2">
              <div className="flex flex-row gap-1 items-start">
                {/* Row with zRank and Symbol */}
                <div className="flex flex-row gap-2 items-center text-left">
                  <RankBadge
                    rank={row.original.zRank}
                    noOfHoldings={strategy?.noOfHoldings}
                    universeLength={universe.universeSecurities.length}
                  />
                  <Label>{row.original.symbol}</Label>
                </div>

                {!portfolioSecurity && (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setSelectedSecurity(row.original);
                      setDeleteSecurityDialogOpen(true);
                    }}
                    className="w-5 h-5 text-muted-foreground"
                  >
                    <CircleX />
                  </Button>
                )}

                {portfolioSecurity && (
                  <div className="flex flex-row gap-1 items-center text-left">
                    <Badge variant="ghost" className="text-left">
                      <Box />
                      {portfolioSecurity.quantity}
                      <XIcon />
                      {new Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: "INR",
                      }).format(Number(portfolioSecurity.averagePrice))}
                    </Badge>
                  </div>
                )}
              </div>
              {showDetails && (
                <Label className="text-muted-foreground max-w-[250px] truncate block">
                  {row.original.name}
                </Label>
              )}
            </div>
          </div>
        );
      },
      enableHiding: false,
      enableSorting: true,
    },
    {
      accessorKey: "industry",
      meta: { className: "hidden md:table-cell" },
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
      accessorKey: "LTP",
      header: "LTP",
      cell: ({ row }) => {
        const ltp = row.original.ltp;
        const prevClose = row.original.previousClose;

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
        const ltpA = rowA.original.ltp;
        const prevCloseA = rowA.original.previousClose;
        const ltpB = rowB.original.ltp;
        const prevCloseB = rowB.original.previousClose;

        const percentChangeA =
          prevCloseA > 0 ? ((ltpA - prevCloseA) / prevCloseA) * 100 : 0;
        const percentChangeB =
          prevCloseB > 0 ? ((ltpB - prevCloseB) / prevCloseB) * 100 : 0;

        return percentChangeA - percentChangeB;
      },
      enableSorting: true,
      enableHiding: false,
    },
    ...metricColumns(strategy.strategyMetrics, showDetails),
  ];

  const [sorting, setSorting] = useState<SortingState>([
    { id: "Rank", desc: false },
  ]);
  const [rowSelection, setRowSelection] = useState({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 1000,
  });
  const hiddenColumns: VisibilityState = { Rank: false, industry: false };
  const [columnVisibility, setColumnVisibility] = useColumnVisibility(
    `portfolios/${universe.portfolioId}/universe`,
    hiddenColumns,
  );
  const [deleteSecurityDialogOpen, setDeleteSecurityDialogOpen] =
    useState(false);
  const [selectedSecurity, setSelectedSecurity] =
    useState<UniverseSecurity | null>(null);

  const table = useReactTable({
    data: universe.universeSecurities,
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
      <Tabs defaultValue="outline" className="w-full h-full flex-col">
        <div className="flex flex-col h-auto md:h-[calc(100dvh-109px)]">
          <div className="flex justify-between pb-2 gap-1">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px]"
            />
            <div className="flex flex-row gap-1">
              <UniverseAddSecurityCombobox
                universe={universe}
                allSecurities={securities}
              />
              <TableColumnSort table={table} />
              <TableColumnSelect table={table} />
              <Button
                variant="outline"
                onClick={() => setShowDetails(!showDetails)}
              >
                <Eye />
              </Button>
            </div>
          </div>
          <TabsContent
            value="outline"
            className="relative flex flex-col gap-4 overflow-auto"
          >
            <DataTable
              data={universe.universeSecurities}
              table={table}
              columns={columns}
              skipPagination={true}
            />
          </TabsContent>
        </div>
      </Tabs>
      {selectedSecurity && (
        <Dialog
          open={deleteSecurityDialogOpen}
          onOpenChange={setDeleteSecurityDialogOpen}
        >
          <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
            <VisuallyHidden>
              <DialogHeader>
                <DialogTitle>Remove from universe</DialogTitle>
              </DialogHeader>
            </VisuallyHidden>
            <UniverseSecurityDeleteForm
              universe={universe}
              strategy={strategy}
              security={selectedSecurity}
              onSuccess={() => setDeleteSecurityDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
