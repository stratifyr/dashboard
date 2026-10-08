"use client";

import { format } from "date-fns";
import { useState } from "react";
import { Download, MoreVerticalIcon } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { DataTable } from "@/components/DataTable";
import { Button } from "@/components/ui/button";
import { DataJobAddCombobox } from "@/components/dashboard/data-job-add-combobox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { DataJobDeleteForm } from "@/components/dashboard/data-job-delete-form";
import { MarketDataJob } from "@/lib/types/market-data-jobs";

type MarketDataJobsTableProps = {
  jobs: string[];
  data: MarketDataJob[];
};

export function MarketDataJobsTable({ jobs, data }: MarketDataJobsTableProps) {
  const columns: ColumnDef<MarketDataJob>[] = [
    {
      accessorKey: "created_at",
      header: "Job",
      cell: ({ row }) => {
        const date = new Date(row.original.createdAt);

        return (
          <div>
            <div className="flex flex-row items-center gap-2 max-w-[200px]">
              <Badge
                className="text-muted-foreground w-[75px] justify-start"
                variant="ghost"
              >
                #{row.original.id}
              </Badge>
              <div className="flex flex-col gap-1">
                <Badge variant="ghost" className="px-0">
                  {row.original.type.toUpperCase().replace(/_/g, " ")}
                </Badge>
                <div className="text-muted-foreground flex flex-row gap-1 whitespace-nowrap items-center justify-start">
                  <span>{format(date, "dd-MM-yyyy")}</span>
                  <span>{format(date, "HH:mm")}</span>
                </div>
              </div>
            </div>
          </div>
        );
      },
      enableHiding: false,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const badgeClass =
          "text-muted-foreground px-1.5 " +
          (row.original.status === "COMPLETED"
            ? "badge-in-range"
            : row.original.status === "CREATED"
              ? "badge-buffer-zone"
              : "badge-out-of-range");
        return (
          <Badge variant="outline" className={badgeClass}>
            {row.original.status}
          </Badge>
        );
      },
      enableHiding: false,
    },
    {
      accessorKey: "errors",
      meta: { className: "hidden md:table-cell" },
      header: "Logs",
      cell: ({ row }) => {
        const errors = row.original.logs?.errors ?? [];

        if (errors.length === 0) {
          return <div>-</div>;
        }

        const visibleErrors = errors.slice(0, 4);
        const remaining = errors.length - visibleErrors.length;

        return (
          <div className="flex flex-wrap gap-1 flex-col w-[200px]">
            {visibleErrors.map((error) => (
              <Label
                className="text-muted-foreground max-w-[400px] truncate block"
                key={error}
              >
                {error}
              </Label>
            ))}

            {remaining > 0 && <Label>... +{remaining}</Label>}
          </div>
        );
      },
      enableHiding: false,
    },
    {
      id: "logs",
      header: "",
      cell: ({ row }) => {
        const { logs, id, type } = row.original;

        const downloadLogs = () => {
          if (!logs) return;

          const blob = new Blob([JSON.stringify(logs, null, 2)], {
            type: "application/json",
          });

          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");

          link.href = url;
          link.download = `data-job-${id}-${type.toLowerCase()}-logs.json`;
          link.click();

          URL.revokeObjectURL(url);
        };

        return (
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              disabled={!logs}
              onClick={downloadLogs}
              aria-label="Download logs"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        );
      },
      enableHiding: false,
    },
    {
      id: "actions",
      cell: ({ row }) => {
        return (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  aria-label="Row actions"
                  className="flex size-8 text-muted-foreground data-[state=open]:bg-muted w-6.5 h-6.5"
                >
                  <MoreVerticalIcon aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => {
                    setDeleteDataJobDialogOpen(true);
                    setSelectedDataJob(row.original);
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

  const [sorting, setSorting] = useState<SortingState>([]);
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

  const [deleteDataJobDialogOpen, setDeleteDataJobDialogOpen] = useState(false);
  const [selectedDataJob, setSelectedDataJob] = useState<MarketDataJob>(
    data[0],
  );

  return (
    <>
      <Tabs defaultValue="outline" className="w-full h-full">
        <div className="flex flex-col h-auto md:h-[calc(100dvh-55px)] px-4">
          <div className="flex items-center gap-2 pb-4">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px]"
            />
            <DataJobAddCombobox jobs={jobs} />
          </div>
          <TabsContent
            value="outline"
            className="flex flex-col gap-4 h-full min-h-0"
          >
            <DataTable
              data={data}
              table={table}
              columns={columns}
              skipPagination={true}
            />
          </TabsContent>
        </div>
      </Tabs>
      <Dialog
        open={deleteDataJobDialogOpen}
        onOpenChange={setDeleteDataJobDialogOpen}
      >
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Delete Job</DialogTitle>
          </VisuallyHidden>
          <DataJobDeleteForm
            job={selectedDataJob}
            onSuccess={() => setDeleteDataJobDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

const globalFilterFn: FilterFn<MarketDataJob> = (
  row,
  _columnId,
  filterValue,
) => {
  const search = String(filterValue).toLowerCase().trim();

  if (!search) return true;

  const { id, type, status, createdAt, logs } = row.original;
  const date = new Date(createdAt);

  const searchableValues = [
    id.toString(),
    type,
    status,
    format(date, "dd-MM-yyyy"),
    format(date, "MMMM"),
    format(date, "MMM"),
    ...(logs?.errors ?? []),
  ];

  return searchableValues.some((value) => value.toLowerCase().includes(search));
};
