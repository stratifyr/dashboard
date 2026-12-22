import { useMemo } from "react";

import { UniqueIdentifier } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  ColumnDef,
  flexRender,
  Table as ReactTable,
} from "@tanstack/react-table";

import { cn } from "@/lib/utils";

import { TablePagination } from "@/components/table-pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type BaseEntity = Record<string, unknown>;

type DataTableProps<TData extends BaseEntity> = {
  data: TData[];
  table: ReactTable<TData>;
  columns: ColumnDef<TData>[];
  skipPagination?: boolean;
};

export function DataTable<TData extends BaseEntity>({
  table,
  columns,
  skipPagination,
}: DataTableProps<TData>) {
  const rows = skipPagination
    ? table.getPrePaginationRowModel().rows
    : table.getRowModel().rows;

  const dataIds = useMemo<UniqueIdentifier[]>(
    () => rows.map((row) => row.id),
    [rows],
  );

  return (
    <>
      <div className="overflow-auto border rounded-lg flex-1 min-h-0">
        <Table>
          {/* Table Header */}
          <TableHeader className="sticky top-0 z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn(
                      "text-left px-4 py-2",
                      (
                        header.column.columnDef.meta as
                          { className?: string } | undefined
                      )?.className,
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          {/* Table Body */}
          <TableBody>
            {rows.length ? (
              <SortableContext
                items={dataIds}
                strategy={verticalListSortingStrategy}
              >
                {rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          "px-4 py-2 text-left",
                          (
                            cell.column.columnDef.meta as
                              { className?: string } | undefined
                          )?.className,
                        )}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </SortableContext>
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {!skipPagination && (
        <div className="sticky bottom-0 pb-2">
          <TablePagination table={table} />
        </div>
      )}
    </>
  );
}
