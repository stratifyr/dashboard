import type { ReactNode } from "react";
import type { Table } from "@tanstack/react-table";

import { TableColumnSelect } from "@/components/table-column-select";
import { TableColumnSort } from "@/components/table-column-sort";
import { cn } from "@/lib/utils";

type DataTableToolbarProps = {
  table: Table<any>;
  children?: ReactNode;
  className?: string;
};

export function DataTableToolbar({
  table,
  children,
  className,
}: DataTableToolbarProps) {
  return (
    <div className={cn("flex flex-row gap-1", className)}>
      {children}
      <TableColumnSort table={table} />
      <TableColumnSelect table={table} />
    </div>
  );
}
