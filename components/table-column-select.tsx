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
  maxSelected?: number;
};

export function TableColumnSelect({
  table,
  mode = "multiple",
  columnIds,
  maxSelected,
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
  const selectedCount = columns.filter((column) =>
    column.getIsVisible(),
  ).length;
  const limitReached =
    maxSelected !== undefined && selectedCount >= maxSelected;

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
          <>
            {maxSelected !== undefined && (
              <div className="px-2 pb-1 pt-0.5 text-xs text-muted-foreground">
                {selectedCount}/{maxSelected} selected
              </div>
            )}
            {columns.map((column) => (
              <ColumnCheckboxItem
                key={column.id}
                column={column}
                disabled={limitReached && !column.getIsVisible()}
              />
            ))}
          </>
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

function ColumnCheckboxItem({
  column,
  disabled,
}: {
  column: Column<any>;
  disabled?: boolean;
}) {
  const [name, subscript] = column.id.split("_");

  return (
    <DropdownMenuCheckboxItem
      className="capitalize py-0.5"
      checked={column.getIsVisible()}
      disabled={disabled}
      onCheckedChange={(value) => {
        if (value && disabled) {
          return;
        }
        column.toggleVisibility(!!value);
      }}
    >
      <Badge className="text-muted-foreground capitalize" variant="ghost">
        {name}
        {subscript}
      </Badge>
    </DropdownMenuCheckboxItem>
  );
}
