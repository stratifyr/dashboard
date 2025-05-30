"use client"

import * as React from "react"
import {
  IconChevronDown,
} from "@tabler/icons-react"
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
} from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Tabs,
  TabsContent,
} from "@/components/ui/tabs"
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {
  ArrowUpDown, Box,
  Droplet,
  Gauge, LockIcon, MoreVerticalIcon, Plus, RotateCw,
  TrendingUp, TrendingUpDown, XIcon
} from "lucide-react";
import {useEffect, useMemo, useState} from "react";
import {Metric} from "@/lib/types/metric";
import {Security} from "@/lib/types/security";
import {TableColumnSelect} from "@/components/TableColumnSelect";
import {cn, formatVolume} from "@/lib/utils";
import {DataTable} from "@/components/DataTable";
import {useColumnVisibility} from "@/lib/hooks/use-column-visiblity";
import {Portfolio, PortfolioSecurity} from "@/lib/types/portfolio";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {Dialog, DialogContent} from "@/components/ui/dialog";
import {AddUnitsForm} from "@/components/dashboard/add-units-form";
import {SellUnitsForm} from "@/components/dashboard/sell-units-form";
import {ExitHoldingForm} from "@/components/dashboard/exit-holding-form";

export const metricColumns = (metrics: Metric[]): ColumnDef<PortfolioSecurity>[] =>
  metrics.map((metric) => ({
    accessorKey: metric.name,
    header: ({ column }) => {
      const [name, subscript] = metric.name.split("_");

      return (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <span>{name}<sub>{subscript}</sub></span>
          <Badge className="p-1" variant="outline">
            {metric.indicator == "Trend" ? <TrendingUp className="size-3"/> :
                metric.indicator == "Momentum" ? <Gauge className="size-3"/> :
                    metric.indicator == "Volume" ? <Droplet className="size-3"/> :
                      metric.indicator == "Volatility" ? <TrendingUpDown className="size-3"/> : <span/>}
          </Badge>
          <ArrowUpDown className="text-muted-foreground opacity-50" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const metricData = row.original.marketData.metrics.find(
        (m) => m.name === metric.name
      );

      if (!metricData) {
        return <Label className="text-muted-foreground">-</Label>;
      }

      const { type, value, zNormalizedValue, weight } = metricData;

      const numValue = Number(value)

      let colorClass = "text-foreground";
      let formattedValue: string

      if (type == "SMA" || type == "EMA") {
        colorClass = Number(row.original.ltp) > numValue ? "text-green-700" : "text-red-700";
        formattedValue = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(numValue);
      } else if (type === "ROC") {
        formattedValue = `${numValue > 0 ? "+" : ""}${numValue.toFixed(2)}%`;
        colorClass = numValue > 0 ? "text-green-700" : "text-red-700";
      } else if (type === "RSI") {
        formattedValue = `${numValue.toFixed(2)}`;
        colorClass = "text-green-700";
        if (numValue > 70 || numValue < 30) {
          colorClass = "text-red-700";
        }
      } else if (type === "VMA") {
        formattedValue = formatVolume(numValue);
        colorClass = Number(row.original.marketData.volume) > numValue ? "text-green-700" : "text-red-700";
      } else {
        formattedValue = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(numValue);
      }

      return (
        <div className="flex flex-col gap-2 pl-4">
          <Label className={colorClass}>
            {formattedValue}
          </Label>
          <Badge variant="secondary" className={colorClass} >
            {(Number(weight)/100).toFixed(2)} x {zNormalizedValue}
          </Badge>
        </div>
      );
    },
    enableHiding: true,
    sortingFn: (rowA, rowB) => {
      const metricA = rowA.original.marketData.metrics.find((m) => m.name === metric.name)
      const metricB = rowB.original.marketData.metrics.find((m) => m.name === metric.name)

      return Number(metricA?.zNormalizedValue) - Number(metricB?.zNormalizedValue);
    },
    enableSorting: true,
  }));

export function HoldingsTable({ portfolio }: { portfolio: Portfolio }) {
  const columns: ColumnDef<PortfolioSecurity>[] = [
    {
      accessorKey: "zRank",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Rank
            <ArrowUpDown className="text-muted-foreground opacity-50" />
          </Button>
        );
      },
      cell: ({ row }) => {
        return (
          <div className="flex flex-col items-center gap-2">
            <Badge
              variant="outline"
              className={row.original.zRank<=(portfolio.noOfHoldings) ?
                "rounded-full font-semibold bg-green-50 text-green-700" :
                "rounded-full font-semibold bg-red-50 text-red-700"
              }
            >
              {row.original.zRank}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {row.original.zScore}
            </span>
          </div>
        );
      },
      enableHiding: false,
      enableSorting: true,
    },
    {
      accessorKey: "image",
      header: "",
      cell: ({ row }) => (
        <Avatar>
          <AvatarImage src={row.original.image} alt={row.original.image} />
          <AvatarFallback className="rounded-lg">{row.original.name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
      ),
      enableHiding: false
    },
    {
      accessorKey: "name",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Name
            <ArrowUpDown className="text-muted-foreground opacity-50"/>
          </Button>
        );
      },
      cell: ({ row }) => (
        <div className="flex flex-col gap-2">
          <div className="flex flex-row gap-2">
            <Label>{row.original.symbol}</Label>
            <Badge variant="secondary">
              <Box/>
              {row.original.quantity}
              <XIcon/>
              {new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
              }).format(
                Number(row.original.averagePrice)
              )}
            </Badge>
            {row.original.fixedAllocation && (
              <>
                <Badge variant="outline">
                  <LockIcon className="text-muted-foreground"/>
                </Badge>
              </>
            )}
          </div>
          <Label className="text-muted-foreground small">{row.original.name}</Label>
        </div>
      ),
      enableHiding: false,
    },
    {
      accessorKey: "isin",
      header: "ISIN",
      cell: ({ row }) => (
        <Label>{row.original.isin}</Label>
      ),
      enableHiding: true,
    },
    {
      accessorKey: "industry",
      header: ({ column }) => {
        const uniqueIndustries = Array.from(
          new Set(column.getFacetedUniqueValues().keys())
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
                  <Badge variant="outline" className="text-muted-foreground px-1.5">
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
    },
    {
      accessorKey: "ltp",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="flex items-center gap-2"
          >
            LTP
            <ArrowUpDown className="h-4 w-4 text-muted-foreground opacity-50"/>
          </Button>
        );
      },
      cell: ({ row }) => {
        const ltp = parseFloat(row.original.ltp);
        const open = parseFloat(row.original.marketData?.open);

        const formattedPrice = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(ltp);

        let percentChange = 0;
        if (open) {
          percentChange = ((ltp - open) / open) * 100;
        }

        const formattedChange = open > 0 ? `${percentChange >= 0 ? "+" : ""}${percentChange.toFixed(2)}%` : "N/A"

        return (
          <div className="flex flex-col gap-2">
            <Label className={percentChange >= 0 ? "text-green-700" : "text-red-700"}>
              {formattedPrice}
            </Label>
            <Badge className={percentChange >= 0 ? "text-green-700" : "text-red-700"} variant="secondary">
              {formattedChange}
            </Badge>
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const ltpA = parseFloat(rowA.original.ltp)
        const openA = parseFloat(rowA.original.marketData?.open)
        const ltpB = parseFloat(rowB.original.ltp)
        const openB = parseFloat(rowB.original.marketData?.open)

        const percentChangeA = openA > 0 ? ((ltpA - openA) / openA) * 100: 0
        const percentChangeB = openB > 0 ? ((ltpB - openB) / openB) * 100: 0

        return percentChangeA - percentChangeB;
      },
      enableSorting: true,
    },
    {
      accessorKey: "ohlc",
      header: "Open High Low Close (OHLC)",
      cell: ({ row }) => {
        const formattedOpenPrice = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(parseFloat(row.original.marketData.open));
        const formattedHighPrice = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(parseFloat(row.original.marketData.high));
        const formattedLowPrice = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(parseFloat(row.original.marketData.low));
        const formattedClosePrice = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(parseFloat(row.original.marketData.close));

        return (
          <div className="justify-items-center grid max-w-[calc(100%-2rem)] grid-cols-2 gap-y-1 p-1 bg-gray-50 rounded-md border text-xs">
            <span>O: {formattedOpenPrice}</span>
            <span>H: {formattedHighPrice}</span>
            <span>C: {formattedClosePrice}</span>
            <span>L: {formattedLowPrice}</span>
          </div>
        )
      },
    },
    {
      accessorKey: "volume",
      header: "Volume",
      cell: ({ row }) => {
        return <Label>{formatVolume(row.original.marketData.volume)}</Label>;
      },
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
            <ArrowUpDown className="h-4 w-4 text-muted-foreground opacity-50"/>
          </Button>
        );
      },
      cell: ({ row }) => {
        const invested = parseFloat(row.original.invested);
        const totalInvestment = parseFloat(portfolio.holdingsInvestedAmount)+parseFloat(portfolio.cashBalance);

        const formattedValue = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(invested);

        const percent = invested / totalInvestment * 100
        const formattedPercent = totalInvestment > 0 ? `${percent.toFixed(2)}%` : "N/A"

        return (
          <div className="flex flex-col gap-2 pl-3">
            <Label >
              {formattedValue}
            </Label>
            <Badge variant="secondary">
              {formattedPercent}
            </Badge>
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const valueA = parseFloat(rowA.original.invested);
        const valueB = parseFloat(rowB.original.invested);
        return valueA - valueB;
      },
      enableSorting: true,
    },
    {
      accessorKey: "value",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="flex items-center gap-1"
          >
            Value
            <ArrowUpDown className="h-4 w-4 text-muted-foreground opacity-50"/>
          </Button>
        );
      },
      cell: ({ row }) => {
        const value = parseFloat(row.original.marketValue);
        const percent = parseFloat(row.original.currentAllocation)

        const formattedValue = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(value);


        const formattedPercent = percent > 0 ? `${percent.toFixed(2)}%` : "0.00%"

        return (
          <div className="flex flex-col gap-2 pl-3">
            <Label >
              {formattedValue}
            </Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge variant="secondary">
                    {formattedPercent}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent side="right" align="center">
                  <Label className="max-w-sm">
                    Ideal Allocation: {row.original.idealAllocation}%
                  </Label>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )},
      sortingFn: (rowA, rowB) => {
        const valueA = parseFloat(rowA.original.marketValue);
        const valueB = parseFloat(rowB.original.marketValue);
        return valueA - valueB;
      },
      enableSorting: true,
    },
    {
      accessorKey: "pl",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="flex items-center gap-1"
          >
            P&L
            <ArrowUpDown className="h-4 w-4 text-muted-foreground opacity-50"/>
          </Button>
        );
      },
      cell: ({ row }) => {
        const pl = parseFloat(row.original.profitLoss);
        const invested = parseFloat(row.original.invested);

        const formattedValue = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(pl);

        const percent = (pl / invested) * 100;

        const formattedChange = invested > 0 ? `${percent >= 0 ? "+" : ""}${percent.toFixed(2)}%` : "0.00%"

        return (
          <div className="flex flex-col gap-2 pl-3">
            <Label className={percent ? (percent >= 0 ? "text-green-700" : "text-red-700") : ""}>
              {formattedValue}
            </Label>
            <Badge className={percent ? (percent >= 0 ? "text-green-700" : "text-red-700") : ""} variant="secondary">
              {formattedChange}
            </Badge>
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
    ...metricColumns(portfolio.strategy.metrics),
    {
      id: "actions",
      cell: ({ row }) => {
        const canAddUnits = Number(row.original.ltp) <= Number(portfolio.cashBalance)
        const canSellUnits = row.original.quantity > 0
        const hasSuggestions = row.original.suggestions && row.original.suggestions.length > 0 || false;
        const hasBuySuggestion = row.original.suggestions && row.original.suggestions.some(s => s.type === "BUY")
        const hasReplaceSuggestion = row.original.suggestions && row.original.suggestions.some(s => s.type === "REPLACE")

        return (
          <div >
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className={cn(
                    "flex size-8 text-muted-foreground data-[state=open]:bg-muted",
                    hasSuggestions &&
                    "animate-pulse border text-yellow-500"
                  )}
                  size="icon"
                >
                  <MoreVerticalIcon />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" >
                {canAddUnits && (
                  <DropdownMenuItem
                    className={hasBuySuggestion ? cn("animate-pulse bg-yellow-100"): ""}
                    onSelect={()=>{
                      setAddUnitsDialogOpen(true)
                      setSelectedPortfolioSecurity(row.original)
                    }}
                  >
                    Add Units
                  </DropdownMenuItem>
                )}
                {canSellUnits && (
                  <>
                    <DropdownMenuItem
                      onSelect={()=>{
                        setSellUnitsDialogOpen(true)
                        setSelectedPortfolioSecurity(row.original)
                      }}
                    >
                      Sell Units
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className={hasReplaceSuggestion ? cn("animate-pulse bg-yellow-100"): ""}
                    >
                      Replace
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={()=>{
                        setExitHoldingDialogOpen(true)
                        setSelectedPortfolioSecurity(row.original)
                      }}
                    >
                      Exit to Cash
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
      enableHiding: false,
    }
  ]

  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [pagination, setPagination] = useState({pageIndex: 0, pageSize: 20})
  const hiddenColumns: VisibilityState = { isin: false, industry: false, volume: false }
  const [columnVisibility, setColumnVisibility] = useColumnVisibility("holdings", hiddenColumns);
  const [addUnitsDialogOpen, setAddUnitsDialogOpen] = useState(false);
  const [sellUnitsDialogOpen, setSellUnitsDialogOpen] = useState(false);
  const [exitHoldingDialogOpen, setExitHoldingDialogOpen] = useState(false);
  const [selectedPortfolioSecurity, setSelectedPortfolioSecurity] = useState<PortfolioSecurity>(portfolio.portfolioSecurities[0]);

  const table = useReactTable({
    data: portfolio.portfolioSecurities,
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
  })

  return (
    <>
      <Tabs defaultValue="outline" className="w-full h-full">
        <div className="flex flex-col h-[calc(100vh-200px)] lg:h-[calc(100vh-140px)]">
          <div className="flex items-center justify-between pb-2">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px]"
            />
            <TableColumnSelect table={table} />
          </div>
          <TabsContent value="outline" className="flex flex-col gap-4 h-full min-h-0">
            <DataTable data={portfolio.portfolioSecurities} table={table} columns={columns}/>
          </TabsContent>
        </div>
      </Tabs>
      <Dialog open={addUnitsDialogOpen} onOpenChange={setAddUnitsDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <AddUnitsForm portfolio={portfolio} portfolioSecurity={selectedPortfolioSecurity} onSuccess={()=>setAddUnitsDialogOpen(false)}/>
        </DialogContent>
      </Dialog>
      <Dialog open={sellUnitsDialogOpen} onOpenChange={setSellUnitsDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <SellUnitsForm portfolio={portfolio} portfolioSecurity={selectedPortfolioSecurity} onSuccess={()=>setSellUnitsDialogOpen(false)}/>
        </DialogContent>
      </Dialog>
      <Dialog open={exitHoldingDialogOpen} onOpenChange={setExitHoldingDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <ExitHoldingForm portfolio={portfolio} portfolioSecurity={selectedPortfolioSecurity} onSuccess={()=>setExitHoldingDialogOpen(false)}/>
        </DialogContent>
      </Dialog>
    </>
  )
}