"use client";

import { format } from "date-fns";
import { useState } from "react";
import { MoreVerticalIcon, Plus } from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  FilterFn,
} from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/DataTable";
import { Button } from "@/components/ui/button";
import { MarketHolidayAddForm } from "@/components/dashboard/market-holiday-add-form";
import { MarketHolidayEditForm } from "@/components/dashboard/market-holiday-edit-form";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { MarketHolidayDeleteForm } from "@/components/dashboard/market-holiday-delete-form";
import { MarketHoliday } from "@/lib/types/market-holidays";

type MarketHolidaysTableProps = {
  data: MarketHoliday[];
  title: string;
  dimPast?: boolean;
  canManage?: boolean;
};

export function MarketHolidaysTable({
  data,
  title,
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

  const [sorting, setSorting] = useState<SortingState>([
    { id: "date", desc: false },
  ]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: data.length,
  });
  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      pagination,
    },
    getRowId: (row) => row.id.toString(),
    globalFilterFn,
    enableRowSelection: true,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  });

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedHoliday, setSelectedHoliday] = useState<MarketHoliday>(
    data[0],
  );

  return (
    <>
      <div className="flex flex-col gap-2 min-h-0">
        <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
        <div className="flex items-center gap-2 justify-between">
          <Input
            placeholder="Search"
            value={(table.getState().globalFilter as string) ?? ""}
            onChange={(event) => table.setGlobalFilter(event.target.value)}
            className="max-w-[300px]"
          />
          {canManage && (
            <Button variant="outline" onClick={() => setAddDialogOpen(true)}>
              <Plus /> Add Holiday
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
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Add Holiday</DialogTitle>
          </VisuallyHidden>
          <MarketHolidayAddForm onSuccess={() => setAddDialogOpen(false)} />
        </DialogContent>
      </Dialog>
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Edit Holiday</DialogTitle>
          </VisuallyHidden>
          <MarketHolidayEditForm
            holiday={selectedHoliday}
            onSuccess={() => setEditDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Delete Holiday</DialogTitle>
          </VisuallyHidden>
          <MarketHolidayDeleteForm
            holiday={selectedHoliday}
            onSuccess={() => setDeleteDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

const globalFilterFn: FilterFn<MarketHoliday> = (
  row,
  _columnId,
  filterValue,
) => {
  const search = String(filterValue).toLowerCase().trim();

  if (!search) return true;

  const { id, date, description } = row.original;
  const holidayDate = new Date(date);

  const searchableValues = [
    id.toString(),
    format(holidayDate, "dd-MM-yyyy"),
    format(holidayDate, "EEEE"),
    format(holidayDate, "MMMM"),
    description,
  ];

  return searchableValues.some((value) => value.toLowerCase().includes(search));
};
