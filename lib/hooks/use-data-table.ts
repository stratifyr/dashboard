"use client";

import { useState } from "react";

import {
  type ColumnDef,
  type ColumnFiltersState,
  type FilterFn,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table";

import { useColumnVisibility } from "@/lib/hooks/use-column-visibility";

type UseDataTableOptions<TData> = {
  data: TData[];
  columns: ColumnDef<TData, any>[];
  getRowId?: (row: TData) => string;
  initialSorting?: SortingState;
  visibilityKey: string;
  hiddenColumns?: VisibilityState;
  persistVisibility?: boolean;
  pageSize?: number;
  globalFilterFn?: FilterFn<TData>;
  enableRowSelection?: boolean;
};

export function useDataTable<TData>({
  data,
  columns,
  getRowId,
  initialSorting = [],
  visibilityKey,
  hiddenColumns = {},
  persistVisibility = true,
  pageSize = 1000,
  globalFilterFn,
  enableRowSelection = true,
}: UseDataTableOptions<TData>) {
  const [sorting, setSorting] = useState<SortingState>(initialSorting);
  const [rowSelection, setRowSelection] = useState({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize,
  });
  const [columnVisibility, setColumnVisibility] = useColumnVisibility(
    visibilityKey,
    hiddenColumns,
    persistVisibility,
  );

  return useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    getRowId,
    globalFilterFn,
    enableRowSelection,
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
}
