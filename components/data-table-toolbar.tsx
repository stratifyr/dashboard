import type { Table } from "@tanstack/react-table";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { TableColumnSelect } from "@/components/table-column-select";
import { TableColumnSort } from "@/components/table-column-sort";

type DataTableToolbarProps = {
  table: Table<any>;
  children?: ReactNode;
  className?: string;
  columnSelectMode?: "multiple" | "single" | "none";
  columnIds?: string[];
  columnSelectMax?: number;
};

export function DataTableToolbar({
  table,
  children,
  className,
  columnSelectMode = "multiple",
  columnIds,
  columnSelectMax,
}: DataTableToolbarProps) {
  return (
    <div className={cn("flex flex-row gap-1", className)}>
      {children}
      <TableColumnSort table={table} />
      {columnSelectMode !== "none" && (
        <TableColumnSelect
          table={table}
          mode={columnSelectMode}
          columnIds={columnIds}
          maxSelected={columnSelectMax}
        />
      )}
    </div>
  );
}
