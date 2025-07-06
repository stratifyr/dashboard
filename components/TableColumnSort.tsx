import type { Table } from "@tanstack/react-table";
import {Button} from "@/components/ui/button";
import {
  IconChevronDown,
  IconLayoutColumns,
} from "@tabler/icons-react"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {Badge} from "@/components/ui/badge";
import * as React from "react";
import {
  ArrowDown, ArrowDownAz,
  ArrowDownNarrowWide, ArrowDownToLine,
  ArrowDownWideNarrow, ArrowUp,
  ArrowUpDown,
  ArrowUpNarrowWide, ArrowUpZA,
  ChevronDownSquare, ChevronsDown, ChevronsUp, ChevronUpSquare
} from "lucide-react";

type TableColumnSortProps = {
  table: Table<any>;
};

import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"; // Adjust the import path as needed

export function TableColumnSort({ table }: TableColumnSortProps): JSX.Element {
  const sorting = table.getState().sorting;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <ArrowUpDown />
          <span className="hidden lg:inline">Sort</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="max-h-60 overflow-y-auto max-w-[150px] px-1 py-2" align="end">
        {table
          .getAllColumns()
          .filter((column) => typeof column.accessorFn !== "undefined" && column.getCanSort())
          .map((column) => {
            const [name, subscript] = column.id.split("_");
            const currentSorting = sorting.find((s) => s.id === column.id);

            return (
              <div
                key={column.id}
                className="flex items-center w-full justify-between gap-1 rounded-md hover:bg-muted/50"
              >
                <Badge className="text-muted-foreground capitalize" variant="ghost">
                  {name}{subscript}
                </Badge>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Button
                    className="w-6 h-6"
                    variant={currentSorting?.desc === false ? "default" : "ghost"}
                    onClick={() => table.setSorting([{ id: column.id, desc: false }])}
                    aria-label={`Sort ${name} Ascending`}
                  >
                    <ArrowDownAz className="w-4 h-4" />
                  </Button>
                  <Button
                    className="w-6 h-6"
                    variant={currentSorting?.desc === true ? "default" : "ghost"}
                    onClick={() => table.setSorting([{ id: column.id, desc: true }])}
                    aria-label={`Sort ${name} Descending`}
                  >
                    <ArrowUpZA className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            );
          })}
      </PopoverContent>
    </Popover>
  );
}
