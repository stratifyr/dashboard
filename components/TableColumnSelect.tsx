import type { Table } from "@tanstack/react-table";
import { IconChevronDown, IconLayoutColumns } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type TableColumnSelectProps = {
  table: Table<any>;
};

export function TableColumnSelect({
  table,
}: TableColumnSelectProps): JSX.Element {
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
        {table
          .getAllColumns()
          .filter(
            (column) =>
              typeof column.accessorFn !== "undefined" && column.getCanHide(),
          )
          .map((column) => {
            const [name, subscript] = column.id.split("_");

            return (
              <DropdownMenuCheckboxItem
                key={column.id}
                className="capitalize py-0.5"
                checked={column.getIsVisible()}
                onCheckedChange={(value) => column.toggleVisibility(!!value)}
              >
                <Badge
                  className="text-muted-foreground capitalize"
                  variant="ghost"
                >
                  {name}
                  {subscript}
                </Badge>
              </DropdownMenuCheckboxItem>
            );
          })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
