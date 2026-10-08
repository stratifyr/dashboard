"use client";

import { useMemo, useState } from "react";
import { Eye } from "lucide-react";
import {
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { DialogHeader } from "@/components/ui/dialog";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { TableColumnSelect } from "@/components/TableColumnSelect";
import { TableColumnSort } from "@/components/TableColumnSort";
import { DataTable } from "@/components/DataTable";
import { UniverseSecurityDeleteForm } from "@/components/dashboard/universe-delete-security-form";
import { UniverseAddSecurityCombobox } from "@/components/dashboard/universe-add-security-combobox";
import { getUniverseColumns } from "@/components/dashboard/universe-table-columns";
import { UniverseSecurity } from "@/lib/types/universe-security";
import { Security } from "@/lib/types/security";
import { useColumnVisibility } from "@/lib/hooks/use-column-visibility";
import { Strategy } from "@/lib/types/strategy";
import { Universe } from "@/lib/types/universe";

type UniverseTableProps = {
  universe: Universe;
  strategy: Strategy;
  securities: Security[];
};

export function UniverseTable({
  universe,
  strategy,
  securities,
}: UniverseTableProps) {
  const [showDetails, setShowDetails] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([
    { id: "Rank", desc: false },
  ]);
  const [rowSelection, setRowSelection] = useState({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 1000,
  });
  const hiddenColumns: VisibilityState = { Rank: false, industry: false };
  const [columnVisibility, setColumnVisibility] = useColumnVisibility(
    `portfolios/${universe.portfolioId}/universe`,
    hiddenColumns,
  );
  const [deleteSecurityDialogOpen, setDeleteSecurityDialogOpen] =
    useState(false);
  const [selectedSecurity, setSelectedSecurity] =
    useState<UniverseSecurity | null>(null);

  const columns = useMemo(
    () =>
      getUniverseColumns({
        universe,
        strategy,
        showDetails,
        onDeleteSecurity: (security) => {
          setSelectedSecurity(security);
          setDeleteSecurityDialogOpen(true);
        },
      }),
    [universe, strategy, showDetails],
  );

  const table = useReactTable({
    data: universe.universeSecurities,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    getRowId: (row) => row.id.toString(),
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  });

  return (
    <>
      <Tabs defaultValue="outline" className="w-full h-full flex-col">
        <div className="flex flex-col h-auto md:h-[calc(100dvh-109px)]">
          <div className="flex justify-between pb-2 gap-1">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px]"
            />
            <div className="flex flex-row gap-1">
              <UniverseAddSecurityCombobox
                universe={universe}
                allSecurities={securities}
              />
              <TableColumnSort table={table} />
              <TableColumnSelect table={table} />
              <Button
                variant="outline"
                onClick={() => setShowDetails(!showDetails)}
              >
                <Eye />
              </Button>
            </div>
          </div>
          <TabsContent
            value="outline"
            className="relative flex flex-col gap-4 overflow-auto"
          >
            <DataTable
              data={universe.universeSecurities}
              table={table}
              columns={columns}
              skipPagination={true}
            />
          </TabsContent>
        </div>
      </Tabs>
      {selectedSecurity && (
        <Dialog
          open={deleteSecurityDialogOpen}
          onOpenChange={setDeleteSecurityDialogOpen}
        >
          <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
            <VisuallyHidden>
              <DialogHeader>
                <DialogTitle>Remove from universe</DialogTitle>
              </DialogHeader>
            </VisuallyHidden>
            <UniverseSecurityDeleteForm
              universe={universe}
              strategy={strategy}
              security={selectedSecurity}
              onSuccess={() => setDeleteSecurityDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
