import { IconChevronDown, IconLayoutColumns } from "@tabler/icons-react";
import type { Column, Table } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type TableColumnSelectProps = {
  table: Table<any>;
  mode?: "multiple" | "single";
  columnIds?: string[];
};

export function TableColumnSelect({
  table,
  mode = "multiple",
  columnIds,
}: TableColumnSelectProps) {
  const columns = table
    .getAllColumns()
    .filter(
      (column) =>
        typeof column.accessorFn !== "undefined" &&
        column.getCanHide() &&
        (!columnIds || columnIds.includes(column.id)),
    );

  const visibleColumnId = columns.find((column) => column.getIsVisible())?.id;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <IconLayoutColumns />
          <span className="hidden lg:inline">Columns</span>
          <IconChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="max-h-60 overflow-y-auto max-w-[150px] px-1 py-2"
        align="end"
      >
        {mode === "single" ? (
          <DropdownMenuRadioGroup
            value={visibleColumnId}
            onValueChange={(value) => {
              table.setColumnVisibility((prev) => {
                const next = { ...prev };
                for (const column of columns) {
                  next[column.id] = column.id === value;
                }
                return next;
              });
            }}
          >
            {columns.map((column) => (
              <ColumnRadioItem key={column.id} columnId={column.id} />
            ))}
          </DropdownMenuRadioGroup>
        ) : (
          columns.map((column) => (
            <ColumnCheckboxItem key={column.id} column={column} />
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ColumnRadioItem({ columnId }: { columnId: string }) {
  const [name, subscript] = columnId.split("_");

  return (
    <DropdownMenuRadioItem value={columnId} className="py-0.5">
      <Badge className="text-muted-foreground capitalize" variant="ghost">
        {name}
        {subscript}
      </Badge>
    </DropdownMenuRadioItem>
  );
}

function ColumnCheckboxItem({ column }: { column: Column<any> }) {
  const [name, subscript] = column.id.split("_");

  return (
    <DropdownMenuCheckboxItem
      className="capitalize py-0.5"
      checked={column.getIsVisible()}
      onCheckedChange={(value) => column.toggleVisibility(!!value)}
    >
      <Badge className="text-muted-foreground capitalize" variant="ghost">
        {name}
        {subscript}
      </Badge>
    </DropdownMenuCheckboxItem>
  );
}
