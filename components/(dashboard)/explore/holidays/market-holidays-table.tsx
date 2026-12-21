"use client";

import { useState } from "react";

import { type ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { MoreVerticalIcon, Plus } from "lucide-react";

import { useDataTable } from "@/lib/hooks/use-data-table";
import { createGlobalFilterFn } from "@/lib/table-filter";
import { MarketHoliday } from "@/lib/types/market-holidays";

import { MarketHolidayAddForm } from "@/components/(dashboard)/explore/holidays/market-holiday-add-form";
import { MarketHolidayDeleteForm } from "@/components/(dashboard)/explore/holidays/market-holiday-delete-form";
import { MarketHolidayEditForm } from "@/components/(dashboard)/explore/holidays/market-holiday-edit-form";
import { DataTable } from "@/components/data-table";
import { FormDialog } from "@/components/form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type MarketHolidaysTableProps = {
  data: MarketHoliday[];
  title: string;
  exchange: "NSE" | "NASDAQ";
  dimPast?: boolean;
  canManage?: boolean;
};

export function MarketHolidaysTable({
  data,
  title,
  exchange,
  dimPast,
  canManage,
}: MarketHolidaysTableProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const columns: ColumnDef<MarketHoliday>[] = [
    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => {
        const date = new Date(row.original.date);
        const isPast = dimPast && date < today;

        return (
          <div className="flex flex-row items-center gap-2">
            <Badge
              variant="ghost"
              className={isPast ? "text-muted-foreground" : ""}
            >
              {format(date, "dd MMM yyyy (EEE)")}
            </Badge>
          </div>
        );
      },
      sortingFn: (rowA, rowB) =>
        new Date(rowA.original.date).getTime() -
        new Date(rowB.original.date).getTime(),
      enableHiding: false,
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => {
        const date = new Date(row.original.date);
        const isPast = dimPast && date < today;

        return (
          <div className="flex items-center gap-2">
            <div
              className={`max-w-[300px] truncate ${isPast ? "text-muted-foreground" : ""}`}
            >
              {row.original.description}
            </div>
          </div>
        );
      },
      enableHiding: false,
    },
    {
      id: "actions",
      cell: ({ row }) => {
        if (!canManage) return <div className="h-6"></div>;

        return (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex size-8 text-muted-foreground data-[state=open]:bg-muted w-6.5 h-6.5"
                >
                  <MoreVerticalIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onSelect={() => {
                    setSelectedHoliday(row.original);
                    setEditDialogOpen(true);
                  }}
                >
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => {
                    setSelectedHoliday(row.original);
                    setDeleteDialogOpen(true);
                  }}
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
      enableHiding: false,
    },
  ];

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedHoliday, setSelectedHoliday] = useState<MarketHoliday>(
    data[0],
  );

  const table = useDataTable({
    data,
    columns,
    getRowId: (row) => row.id.toString(),
    initialSorting: [{ id: "date", desc: false }],
    visibilityKey: "market-holidays",
    pageSize: data.length,
    globalFilterFn,
  });

  return (
    <>
      <div className="flex flex-col gap-2 min-h-0">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
          {canManage && (
            <Button variant="outline" onClick={() => setAddDialogOpen(true)}>
              <Plus /> Add
            </Button>
          )}
        </div>
        <DataTable
          data={data}
          table={table}
          columns={columns}
          skipPagination={true}
        />
      </div>
      <FormDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        title={`Add ${exchange} Holiday`}
        hiddenTitle
      >
        <MarketHolidayAddForm
          exchange={exchange}
          onSuccess={() => setAddDialogOpen(false)}
        />
      </FormDialog>
      <FormDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        title="Edit Holiday"
        hiddenTitle
      >
        <MarketHolidayEditForm
          holiday={selectedHoliday}
          onSuccess={() => setEditDialogOpen(false)}
        />
      </FormDialog>
      <FormDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Holiday"
        hiddenTitle
      >
        <MarketHolidayDeleteForm
          holiday={selectedHoliday}
          onSuccess={() => setDeleteDialogOpen(false)}
        />
      </FormDialog>
    </>
  );
}

const globalFilterFn = createGlobalFilterFn<MarketHoliday>((holiday) => {
  const date = new Date(holiday.date);

  return [
    holiday.id.toString(),
    format(date, "dd-MM-yyyy"),
    format(date, "EEEE"),
    format(date, "MMMM"),
    holiday.description,
  ];
});
