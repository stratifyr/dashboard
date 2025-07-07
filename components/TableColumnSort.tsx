import type { Table } from "@tanstack/react-table";
import { ArrowDownAz, ArrowUpDown, ArrowUpZA } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";

type TableColumnSortProps = {
  table: Table<any>;
};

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
      <PopoverContent
        className="max-h-60 overflow-y-auto max-w-[150px] px-1 py-2"
        align="end"
      >
        {table
          .getAllColumns()
          .filter(
            (column) =>
              typeof column.accessorFn !== "undefined" && column.getCanSort(),
          )
          .map((column) => {
            const [name, subscript] = column.id.split("_");
            const currentSorting = sorting.find((s) => s.id === column.id);

            return (
              <div
                key={column.id}
                className="flex items-center w-full justify-between gap-1 rounded-md hover:bg-muted/50"
              >
                <Badge
                  className="text-muted-foreground capitalize"
                  variant="ghost"
                >
                  {name}
                  {subscript}
                </Badge>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Button
                    className="w-6 h-6"
                    variant={
                      currentSorting?.desc === false ? "default" : "ghost"
                    }
                    onClick={() =>
                      table.setSorting([{ id: column.id, desc: false }])
                    }
                    aria-label={`Sort ${name} Ascending`}
                  >
                    <ArrowDownAz className="w-4 h-4" />
                  </Button>
                  <Button
                    className="w-6 h-6"
                    variant={
                      currentSorting?.desc === true ? "default" : "ghost"
                    }
                    onClick={() =>
                      table.setSorting([{ id: column.id, desc: true }])
                    }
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
