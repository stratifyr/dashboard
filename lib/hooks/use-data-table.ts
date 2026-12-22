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
  type OnChangeFn,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table";

type UseDataTableOptions<TData> = {
  data: TData[];
  columns: ColumnDef<TData, any>[];
  getRowId?: (row: TData) => string;
  initialSorting?: SortingState;
  visibilityKey: string;
  hiddenColumns?: VisibilityState;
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
  const [visibilityState, setVisibilityState] = useState(() => ({
    key: visibilityKey,
    visibility: hiddenColumns,
  }));

  let currentVisibility = visibilityState;

  // Re-initialize when the visibility key changes (e.g. responsive breakpoints).
  if (visibilityState.key !== visibilityKey) {
    currentVisibility = {
      key: visibilityKey,
      visibility: hiddenColumns,
    };
    setVisibilityState(currentVisibility);
  }

  const setColumnVisibility: OnChangeFn<VisibilityState> = (updater) => {
    setVisibilityState((prev) => {
      const base =
        prev.key === visibilityKey
          ? prev.visibility
          : currentVisibility.visibility;
      return {
        key: visibilityKey,
        visibility: typeof updater === "function" ? updater(base) : updater,
      };
    });
  };

  return useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility: currentVisibility.visibility,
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
