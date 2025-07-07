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
import { ArrowUpDown, Box, Eye, SquarePen, XIcon } from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { TableColumnSelect } from "@/components/TableColumnSelect";
import { TableColumnSort } from "@/components/TableColumnSort";
import { HoldingsEditForm } from "@/components/dashboard/holdings-edit-qty-form";
import { DataTable } from "@/components/DataTable";
import { useColumnVisibility } from "@/lib/hooks/use-column-visiblity";
import { PortfolioSecurity } from "@/lib/types/portfolio-security";
import { Portfolio } from "@/lib/types/portfolio";

type HoldingsConsolidatedTableProps = {
  portfolios: Portfolio[];
  securities: PortfolioSecurity[];
};

export function HoldingsConsolidatedTable({
  portfolios,
  securities,
}: HoldingsConsolidatedTableProps) {
  const [showDetails, setShowDetails] = useState(true);
  const columns: ColumnDef<PortfolioSecurity>[] = [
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
              {/* Row with zRank and Symbol */}
              <div className="flex flex-row gap-2 items-center text-left">
                <Label>{row.original.symbol}</Label>
              </div>

              {/* Row with Quantity and Average Price */}
              <div className="flex flex-row gap-1 items-center text-left">
                <Badge variant="ghost" className="text-left">
                  <Box />
                  {row.original.quantity}
                  <XIcon />
                  {new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: "INR",
                  }).format(Number(row.original.averagePrice))}
                </Badge>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setEditHoldingDialogOpen(true);
                    setSelectedPortfolioSecurity(row.original);
                  }}
                  className="w-5 h-5 text-muted-foreground"
                >
                  <SquarePen />
                </Button>
              </div>
            </div>

            {showDetails && (
              <Label className="text-muted-foreground small hidden sm:block">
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
      accessorKey: "investment",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="flex items-center gap-1"
          >
            Invested
            <ArrowUpDown className="h-4 w-4 text-muted-foreground opacity-50" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const invested = parseFloat(row.original.invested);
        const totalCashBalance = portfolios.reduce(
          (sum, p) => sum + Number(p.cashBalance),
          0,
        );
        const totalInvestedValue = portfolios.reduce(
          (sum, p) => sum + Number(p.holdingsInvestedAmount),
          0,
        );
        const totalInvestment = totalInvestedValue + totalCashBalance;

        const formattedValue = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(invested);

        const percent = (invested / totalInvestment) * 100;
        const formattedPercent =
          totalInvestment > 0 ? `${percent.toFixed(2)}%` : "N/A";

        return (
          <div className="flex flex-col gap-2 pl-3">
            <Label>{formattedValue}</Label>
            {showDetails && <Badge variant="ghost">{formattedPercent}</Badge>}
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const valueA = parseFloat(rowA.original.invested);
        const valueB = parseFloat(rowB.original.invested);
        return valueA - valueB;
      },
      enableSorting: true,
      enableHiding: false,
    },
    {
      accessorKey: "value",
      header: () => <span className="pl-15">Value</span>,
      cell: ({ row }) => {
        const invested = parseFloat(row.original.invested);
        const value = parseFloat(row.original.marketValue);
        const percent = parseFloat(row.original.currentAllocation);

        const formattedInvested = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(invested);
        const formattedValue = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(value);

        const formattedPercent =
          percent > 0 ? `${percent.toFixed(2)}%` : "0.00%";

        return (
          <div className="flex flex-col gap-1 max-w-[150px]">
            <div className="flex flex-row items-center justify-end gap-1">
              <span>{formattedValue}</span>
              <span>({formattedPercent})</span>
            </div>

            {showDetails && (
              <div className="flex flex-row items-center justify-end text-xs gap-1">
                <div className="flex items-center gap-1">
                  <span className="text-muted-foreground">Invested </span>
                  <span>{formattedInvested}</span>
                </div>
              </div>
            )}
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const valueA = parseFloat(rowA.original.marketValue);
        const valueB = parseFloat(rowB.original.marketValue);
        return valueA - valueB;
      },
      enableSorting: true,
    },
    {
      accessorKey: "P&L",
      header: () => <span className="pl-15">P&L</span>,
      cell: ({ row }) => {
        const ltp = parseFloat(row.original.ltp);
        const prevClose = parseFloat(row.original.previousClose);

        const formattedLTP = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(ltp);

        const ltpPercent = ((ltp - prevClose) / prevClose) * 100;

        const formattedLTPPercent =
          prevClose > 0
            ? `${ltpPercent >= 0 ? "+" : ""}${ltpPercent.toFixed(2)}%`
            : "N/A";

        const pl = parseFloat(row.original.profitLoss);
        const invested = parseFloat(row.original.invested);

        const formattedPL = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(pl);

        const plPercent = (pl / invested) * 100;

        const formattedPLPercent =
          invested > 0
            ? `${plPercent >= 0 ? "+" : ""}${plPercent.toFixed(2)}%`
            : "0.00%";

        return (
          <div className="flex flex-col gap-1 max-w-[150px]">
            <div className="flex flex-row items-center justify-end gap-1">
              <span
                className={
                  plPercent
                    ? plPercent >= 0
                      ? "text-green-700"
                      : "text-red-700"
                    : ""
                }
              >
                {formattedPL}
              </span>
              <span
                className={
                  plPercent
                    ? plPercent >= 0
                      ? "text-green-700 font-semibold"
                      : "text-red-700 font-semibold"
                    : "font-semibold"
                }
              >
                ({formattedPLPercent})
              </span>
            </div>

            {showDetails && (
              <div className="flex flex-row items-center justify-end text-xs gap-1">
                <div className="flex items-center gap-1">
                  <span className="text-muted-foreground">LTP</span>
                  <span
                    className={
                      ltpPercent
                        ? ltpPercent >= 0
                          ? "text-green-700"
                          : "text-red-700"
                        : ""
                    }
                  >
                    {formattedLTP}
                  </span>
                </div>
                <span
                  className={
                    ltpPercent
                      ? ltpPercent >= 0
                        ? "text-green-700"
                        : "text-red-700"
                      : ""
                  }
                >
                  ({formattedLTPPercent})
                </span>
              </div>
            )}
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const valueA = parseFloat(rowA.original.profitLoss);
        const valueB = parseFloat(rowB.original.profitLoss);
        return valueA - valueB;
      },
      enableSorting: true,
    },
    {
      accessorKey: "LTP",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="flex items-center gap-2"
          >
            LTP
            <ArrowUpDown className="h-4 w-4 text-muted-foreground opacity-50" />
          </Button>
        );
      },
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
              className={percentChange >= 0 ? "text-green-700" : "text-red-700"}
            >
              {formattedPrice}
            </Label>
            <Badge
              className={percentChange >= 0 ? "text-green-700" : "text-red-700"}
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
  ];

  const [sorting, setSorting] = useState<SortingState>([
    { id: "symbol", desc: false },
  ]);
  const [rowSelection, setRowSelection] = useState({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 1000,
  });
  const hiddenColumns: VisibilityState = { investment: false, LTP: false };
  const [columnVisibility, setColumnVisibility] = useColumnVisibility(
    "holdings",
    hiddenColumns,
  );
  const [editHoldingDialogOpen, setEditHoldingDialogOpen] = useState(false);
  const [selectedPortfolioSecurity, setSelectedPortfolioSecurity] =
    useState<PortfolioSecurity>(securities[0]);

  const table = useReactTable({
    data: securities,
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
        <div className="flex flex-col h-[calc(100vh-200px)] lg:h-[calc(100vh-140px)]">
          <div className="flex items-center justify-between pb-2 gap-1">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px]"
            />
            <div className="flex flex-row gap-1">
              <TableColumnSort table={table} />
              <TableColumnSelect table={table} />
              <div className="hidden sm:block">
                <Button
                  variant="outline"
                  onClick={() => setShowDetails(!showDetails)}
                >
                  <Eye />
                </Button>
              </div>
            </div>
          </div>
          <TabsContent
            value="outline"
            className="flex flex-col gap-4 h-full min-h-0"
          >
            <DataTable
              data={securities}
              table={table}
              columns={columns}
              skipPagination={true}
            />
          </TabsContent>
        </div>
      </Tabs>
      <Dialog
        open={editHoldingDialogOpen}
        onOpenChange={setEditHoldingDialogOpen}
      >
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Edit Holding</DialogTitle>
          </VisuallyHidden>
          <HoldingsEditForm
            security={selectedPortfolioSecurity}
            onSuccess={() => setEditHoldingDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
