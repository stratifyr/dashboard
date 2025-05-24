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
  DropdownMenuContent,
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
  ArrowUpDown,
  Droplet,
  Gauge, Plus,
  TrendingUp, TrendingUpDown
} from "lucide-react";
import {useEffect, useMemo, useState} from "react";
import {Metric} from "@/lib/api/metric/metric";
import {Security} from "@/lib/api/security/security";
import {TableColumnSelect} from "@/components/TableColumnSelect";
import {formatVolume} from "@/lib/utils";
import {DataTable} from "@/components/DataTable";
import {Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger} from "@/components/ui/sheet";
import {UniverseForm} from "@/app/(dashboard)/explore/components/UniverseForm";

const staticColumns: ColumnDef<Security>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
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
        <Label>{row.original.symbol}</Label>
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
          <Label className={percentChange >= 0 ? "text-green-800" : "text-red-800"}>
            {formattedPrice}
          </Label>
          <Badge className={percentChange >= 0 ? "text-green-800" : "text-red-800"} variant="secondary">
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
]

export const metricColumns = (metrics: Metric[]): ColumnDef<Security>[] =>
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
          <Badge className="p-1" variant="default">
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
        (m) => m.id === metric.id
      );

      if (!metricData) {
        return <Label className="text-muted-foreground">-</Label>;
      }

      const { type, value, normalizedValue } = metricData;

      const numValue = Number(value)

      let colorClass = "text-foreground";
      let formattedValue: string

      if (type == "SMA" || type == "EMA") {
        colorClass = Number(row.original.ltp) > numValue ? "text-green-800" : "text-red-800";
        formattedValue = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(numValue);
      } else if (type === "ROC") {
        formattedValue = `${numValue > 0 ? "+" : ""}${numValue.toFixed(2)}%`;
        colorClass = numValue > 0 ? "text-green-800" : "text-red-800";
      } else if (type === "RSI") {
        formattedValue = `${numValue.toFixed(2)}`;
        colorClass = "text-green-800";
        if (numValue > 70 || numValue < 30) {
          colorClass = "text-red-800";
        }
      } else if (type === "VMA") {
        formattedValue = formatVolume(numValue);
        colorClass = Number(row.original.marketData.volume) > numValue ? "text-green-800" : "text-red-800";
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
            {normalizedValue.toFixed(2)}
          </Badge>
        </div>
      );
    },
    enableHiding: true,
    sortingFn: (rowA, rowB) => {
      const metricA = rowA.original.marketData.metrics.find((m) => m.id === metric.id)
      const metricB = rowB.original.marketData.metrics.find((m) => m.id === metric.id)

      return Number(metricA?.normalizedValue) - Number(metricB?.normalizedValue);
    },
    enableSorting: true,
  }));

export function SecuritiesTable({ data, metrics }: { data: Security[], metrics: Metric[] }) {
  const columns = [...staticColumns, ...metricColumns(metrics)]
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState({})
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [pagination, setPagination] = useState({pageIndex: 0, pageSize: 20})
  const hiddenColumns: VisibilityState = { isin: false, ohlc: false, volume: false }
  metrics.forEach((metric) => (hiddenColumns[metric.name] = false))
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(() => {
    const savedVisibility = localStorage.getItem("securitiesColumns");
    return savedVisibility ? JSON.parse(savedVisibility) : hiddenColumns;
  });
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
  })

  useEffect(() => {
    localStorage.setItem("securitiesColumns", JSON.stringify(columnVisibility));
  }, [columnVisibility]);

  const selectedSecurities = useMemo(
    () => table.getSelectedRowModel().rows.map((row) => row.original),
    [rowSelection]
  );

  return (
    <>
      <Tabs defaultValue="outline" className="w-full h-full">
        <div className="flex flex-col h-[calc(100vh-100px)] px-4 lg:px-6">
          <div className="flex items-center justify-between pb-4">
            <Input
              placeholder="Search"
              value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
              onChange={(event) =>
                table.getColumn("name")?.setFilterValue(event.target.value)
              }
              className="max-w-[300px]"
            />
            {selectedSecurities.length > 0 ?
              (
                <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                  <SheetTrigger asChild>
                    <Button><Plus />New Universe</Button>
                  </SheetTrigger>
                  <SheetContent className="flex flex-1 flex-col gap-4 overflow-y-auto py-4">
                    <SheetHeader className="pb-0">
                      <SheetTitle>Create Stock Universe</SheetTitle>
                    </SheetHeader>
                    <div className="px-4 py-0">
                      <UniverseForm securities={selectedSecurities} onSuccess={() => {
                        setSheetOpen(false)
                      }}/>
                    </div>
                  </SheetContent>
                </Sheet>
              ) :
              <TableColumnSelect table={table} />
            }
          </div>
          <TabsContent value="outline" className="flex flex-col gap-4 h-full min-h-0">
            <DataTable data={data} table={table} columns={columns}/>
          </TabsContent>
        </div>
      </Tabs>
    </>
  )
}