"use client";

import { useMemo, useState } from "react";
import { Eye } from "lucide-react";
import {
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

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { TableColumnSelect } from "@/components/TableColumnSelect";
import { TableColumnSort } from "@/components/TableColumnSort";
import { DataTable } from "@/components/DataTable";
import { getSecuritiesColumns } from "@/components/dashboard/securities-table-columns";
import { useColumnVisibility } from "@/lib/hooks/use-column-visibility";
import { Metric } from "@/lib/types/metric";
import { Security } from "@/lib/types/security";

type SecuritiesTableProps = {
  data: Security[];
  metrics: Metric[];
};

export function SecuritiesTable({ data, metrics }: SecuritiesTableProps) {
  const [showDetails, setShowDetails] = useState(true);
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

  const columns = useMemo(
    () => getSecuritiesColumns({ metrics, showDetails }),
    [metrics, showDetails],
  );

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

  return (
    <Tabs defaultValue="outline" className="w-full h-full">
      <div className="flex flex-col h-auto md:h-[calc(100dvh-55px)] px-4">
        <div className="flex items-center justify-between pb-4">
          <Input
            placeholder="Search"
            value={(table.getState().globalFilter as string) ?? ""}
            onChange={(event) => table.setGlobalFilter(event.target.value)}
            className="max-w-[300px]"
          />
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
  );
}
