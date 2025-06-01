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
  Gauge, Info, LockIcon, MoreVerticalIcon, SquarePen,
  TrendingUp, TrendingUpDown, XIcon
} from "lucide-react";
import {useState} from "react";
import {Metric} from "@/lib/types/metric";
import {TableColumnSelect} from "@/components/TableColumnSelect";
import {cn, formatVolume} from "@/lib/utils";
import {DataTable} from "@/components/DataTable";
import {useColumnVisibility} from "@/lib/hooks/use-column-visiblity";
import {Portfolio} from "@/lib/types/portfolio";
import {Dialog, DialogContent, DialogTitle} from "@/components/ui/dialog";
import {AddUnitsForm} from "@/components/dashboard/add-units-form";
import {SellUnitsForm} from "@/components/dashboard/sell-units-form";
import {ExitHoldingForm} from "@/components/dashboard/exit-holding-form";
import {ReplaceHoldingForm} from "@/components/dashboard/replace-holding-form";
import {VisuallyHidden} from "@radix-ui/react-visually-hidden";
import {PortfolioSecurity} from "@/lib/types/portfolio-security";
import {PortfolioUniverse} from "@/lib/types/portfolio-universe";
import {DeleteHoldingForm} from "@/components/dashboard/delete-holding-form";
import {AddHoldingCombobox} from "@/components/dashboard/add-holding-combobox";
import {EditHoldingForm} from "@/components/dashboard/edit-holding-form";
import {TableColumnSort} from "@/components/TableColumnSort";

export const metricColumns = (metrics: Metric[]): ColumnDef<PortfolioSecurity>[] =>
  metrics.map((metric) => ({
    accessorKey: metric.name,
    header: ({ column }) => {
      const [name, subscript] = metric.name.split("_");

      return (
        <div className="flex justify-left gap-2 pl-3">
          <span>{name}<sub>{subscript}</sub></span>
          <Badge className="p-1" variant="outline">
            {metric.indicator == "Trend" ? <TrendingUp className="size-3"/> :
                metric.indicator == "Momentum" ? <Gauge className="size-3"/> :
                    metric.indicator == "Volume" ? <Droplet className="size-3"/> :
                      metric.indicator == "Volatility" ? <TrendingUpDown className="size-3"/> : <span/>}
          </Badge>
        </div>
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
          <Badge variant="ghost" className={colorClass} >
            {(Number(weight)/100).toFixed(2)} x {zNormalizedValue}
          </Badge>
        </div>
      );
    },
    sortingFn: (rowA, rowB) => {
      const metricA = rowA.original.marketData.metrics.find((m) => m.name === metric.name)
      const metricB = rowB.original.marketData.metrics.find((m) => m.name === metric.name)

      return Number(metricA?.zNormalizedValue) - Number(metricB?.zNormalizedValue);
    },
    enableHiding: true,
    enableSorting: true,
  }));

export function HoldingsTable({ portfolio, universe }: { portfolio: Portfolio, universe: PortfolioUniverse }) {
  const columns: ColumnDef<PortfolioSecurity>[] = [
    {
      accessorKey: "Rank",
      header: ({ column }) => (
        <span className="justify-center items-center px-2">Rank</span>
      ),
      cell: ({ row }) => {
        return (
          <div className="flex flex-col items-center gap-2">
            <Badge
              variant="outline"
              className={row.original.zRank<=(portfolio.noOfHoldings) ?
                "rounded-full w-[30px] font-semibold bg-green-50 text-green-700" :
                "rounded-full w-[30px] font-semibold bg-red-50 text-red-700"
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
      sortingFn: (rowA, rowB) => {
        const rankA = rowA.original.zRank
        const rankB = rowB.original.zRank

        return rankA - rankB;
      },
      enableHiding: false,
    },
    {
      accessorKey: "symbol",
      header: ({ column }) => (
        <span className="pl-15">Name</span>
      ),
      cell: ({ row }) => (
        <div className="flex flex-row items-center">
          <Avatar className="hidden sm:block mx-5">
            <AvatarImage src={row.original.image} alt={row.original.image} />
            <AvatarFallback className="rounded-lg">{row.original.name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-2">
            <div className="flex flex-col sm:flex-row gap-1 sm:gap-1 items-start">
              {/* Row with zRank and Symbol */}
              <div className="flex flex-row gap-2 items-center text-left">
                <Badge
                  variant="outline"
                  className={
                    row.original.zRank <= portfolio.noOfHoldings
                      ? "rounded-full w-[30px] font-semibold bg-green-50 text-green-700"
                      : "rounded-full w-[30px] font-semibold bg-red-50 text-red-700"
                  }
                >
                  {row.original.zRank}
                </Badge>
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

            <Label className="text-muted-foreground small hidden sm:block">{row.original.name}</Label>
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
      enableSorting: false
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
            <Badge variant="ghost">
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
      enableHiding: false,
    },
    {
      accessorKey: "value",
      header: ({ column }) => (
        <span className="pl-15">Value</span>
      ),
      cell: ({ row }) => {
        const invested = parseFloat(row.original.invested);
        const value = parseFloat(row.original.marketValue);
        const percent = parseFloat(row.original.currentAllocation)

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

        const formattedPercent = percent > 0 ? `${percent.toFixed(2)}%` : "0.00%"

        return (
          <div className="flex flex-col gap-1 max-w-[150px]">
            <div className="flex flex-row items-center justify-end gap-1">
              <span>
                {formattedValue}
              </span>
              <span>
                ({formattedPercent})
              </span>
            </div>

            <div className="flex flex-row items-center justify-end text-xs gap-1">
              <div className="flex items-center gap-1">
                <span className="text-muted-foreground">Invested </span>
                <span>
                  {formattedInvested}
                </span>
              </div>
            </div>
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
      header: ({ column }) => (
        <span className="pl-15">P&L</span>
      ),
      cell: ({ row }) => {
        const ltp = parseFloat(row.original.ltp);
        const open = parseFloat(row.original.marketData?.close);

        const formattedLTP = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(ltp);

        let ltpPercent = 0;
        if (open) {
          ltpPercent = ((ltp - open) / open) * 100;
        }

        const formattedLTPPercent = open > 0 ? `${ltpPercent >= 0 ? "+" : ""}${ltpPercent.toFixed(2)}%` : "N/A"

        const pl = parseFloat(row.original.profitLoss);
        const invested = parseFloat(row.original.invested);

        const formattedPL = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(pl);

        const plPercent = (pl / invested) * 100;

        const formattedPLPercent = invested > 0 ? `${plPercent >= 0 ? "+" : ""}${plPercent.toFixed(2)}%` : "0.00%"

        return (
          <div className="flex flex-col gap-1 max-w-[150px]">
            <div className="flex flex-row items-center justify-end gap-1">
              <span className={plPercent ? (plPercent >= 0 ? "text-green-700" : "text-red-700") : ""}>
                {formattedPL}
              </span>
              <span className={plPercent ? (plPercent >= 0 ? "text-green-700" : "text-red-700") : ""}>
                ({formattedPLPercent})
              </span>
            </div>

            <div className="flex flex-row items-center justify-end text-xs gap-1">
              <div className="flex items-center gap-1">
                <span className="text-muted-foreground">LTP</span>
                <span className={ltpPercent ? (ltpPercent >= 0 ? "text-green-700" : "text-red-700") : ""}>
                  {formattedLTP}
                </span>
              </div>
              <span className={ltpPercent ? (ltpPercent >= 0 ? "text-green-700" : "text-red-700") : ""}>
                ({formattedLTPPercent})
              </span>
            </div>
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
            <Badge className={percentChange >= 0 ? "text-green-700" : "text-red-700"} variant="ghost">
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
      enableHiding: false,
    },
    ...metricColumns(portfolio.strategy.metrics),
    {
      id: "actions",
      cell: ({ row }) => {
        const canAddUnits = Number(row.original.ltp) <= Number(portfolio.cashBalance)
        const canSellUnits = row.original.quantity > 0
        const canDeleteHolding = row.original.quantity == 0
        const hasSuggestions = row.original.suggestions && row.original.suggestions.length > 0 || false;
        const hasBuySuggestion = row.original.suggestions && row.original.suggestions.some(s => s.type === "BUY")
        const hasReplaceSuggestion = row.original.suggestions && row.original.suggestions.some(s => s.type === "REPLACE")

        return (
          <div>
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
                    {hasReplaceSuggestion && (
                      <DropdownMenuItem
                        onSelect={()=>{
                          setReplaceHoldingDialogOpen(true)
                          setSelectedPortfolioSecurity(row.original)
                        }}
                        className={cn("animate-pulse bg-yellow-100")}
                      >
                        Replace
                      </DropdownMenuItem>
                    )}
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
                {canDeleteHolding && (
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={()=>{
                      setDeleteHoldingDialogOpen(true)
                      setSelectedPortfolioSecurity(row.original)
                    }}
                  >
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
      enableHiding: false,
    }
  ]

  const [sorting, setSorting] = useState<SortingState>([{ id: "Rank", desc: false }])
  const [rowSelection, setRowSelection] = useState({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [pagination, setPagination] = useState({pageIndex: 0, pageSize: 20})
  const hiddenColumns: VisibilityState = { Rank: false, industry: false, investment: false, value: false, LTP: false }
  portfolio.strategy.metrics.forEach((metric) => (hiddenColumns[metric.name] = false))
  const [columnVisibility, setColumnVisibility] = useColumnVisibility("holdings", hiddenColumns);
  const [addUnitsDialogOpen, setAddUnitsDialogOpen] = useState(false);
  const [sellUnitsDialogOpen, setSellUnitsDialogOpen] = useState(false);
  const [replaceHoldingDialogOpen, setReplaceHoldingDialogOpen] = useState(false);
  const [exitHoldingDialogOpen, setExitHoldingDialogOpen] = useState(false);
  const [deleteHoldingDialogOpen, setDeleteHoldingDialogOpen] = useState(false);
  const [editHoldingDialogOpen, setEditHoldingDialogOpen] = useState(false);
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
          <div className="flex items-center justify-between pb-2 gap-1">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px]"
            />
            <div className="flex flex-row gap-1">
              <AddHoldingCombobox portfolio={portfolio} universe={universe.universeSecurities}/>
              <TableColumnSort table={table} />
              <TableColumnSelect table={table} />
            </div>
          </div>
          <TabsContent value="outline" className="flex flex-col gap-4 h-full min-h-0">
            <DataTable data={portfolio.portfolioSecurities} table={table} columns={columns}/>
          </TabsContent>
        </div>
      </Tabs>
      <Dialog open={addUnitsDialogOpen} onOpenChange={setAddUnitsDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Add Units</DialogTitle>
          </VisuallyHidden>
          <AddUnitsForm portfolio={portfolio} security={selectedPortfolioSecurity} onSuccess={()=>setAddUnitsDialogOpen(false)}/>
        </DialogContent>
      </Dialog>
      <Dialog open={sellUnitsDialogOpen} onOpenChange={setSellUnitsDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Sell Units</DialogTitle>
          </VisuallyHidden>
          <SellUnitsForm portfolio={portfolio} portfolioSecurity={selectedPortfolioSecurity} onSuccess={()=>setSellUnitsDialogOpen(false)}/>
        </DialogContent>
      </Dialog>
      <Dialog open={replaceHoldingDialogOpen} onOpenChange={setReplaceHoldingDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Replace Holding</DialogTitle>
          </VisuallyHidden>
          <ReplaceHoldingForm
            portfolio={portfolio}
            security={selectedPortfolioSecurity}
            securities={universe.universeSecurities}
            onSuccess={()=>setReplaceHoldingDialogOpen(false)}/>
        </DialogContent>
      </Dialog>
      <Dialog open={exitHoldingDialogOpen} onOpenChange={setExitHoldingDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Exit Units</DialogTitle>
          </VisuallyHidden>
          <ExitHoldingForm portfolio={portfolio} portfolioSecurity={selectedPortfolioSecurity} onSuccess={()=>setExitHoldingDialogOpen(false)}/>
        </DialogContent>
      </Dialog>
      <Dialog open={deleteHoldingDialogOpen} onOpenChange={setDeleteHoldingDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Delete Holding</DialogTitle>
          </VisuallyHidden>
          <DeleteHoldingForm portfolio={portfolio} security={selectedPortfolioSecurity} onSuccess={()=>setDeleteHoldingDialogOpen(false)}/>
        </DialogContent>
      </Dialog>
      <Dialog open={editHoldingDialogOpen} onOpenChange={setEditHoldingDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Edit Holding</DialogTitle>
          </VisuallyHidden>
          <EditHoldingForm portfolio={portfolio} security={selectedPortfolioSecurity} onSuccess={()=>setEditHoldingDialogOpen(false)}/>
        </DialogContent>
      </Dialog>
    </>
  )
}