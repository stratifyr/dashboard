"use client";

import { useMemo, useState } from "react";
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
import { Eye } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { TableColumnSelect } from "@/components/TableColumnSelect";
import { TableColumnSort } from "@/components/TableColumnSort";
import { getHoldingsConsolidatedColumns } from "@/components/dashboard/holdings-consolidated-table-columns";
import { HoldingsEditDialog } from "@/components/dashboard/holdings-edit-dialog";
import { DataTable } from "@/components/DataTable";
import { useColumnVisibility } from "@/lib/hooks/use-column-visibility";
import { PortfolioHolding } from "@/lib/types/portfolio";
import { Portfolio } from "@/lib/types/portfolio";

type HoldingsConsolidatedTableProps = {
  portfolios: Portfolio[];
  securities: PortfolioHolding[];
};

export function HoldingsConsolidatedTable({
  portfolios,
  securities,
}: HoldingsConsolidatedTableProps) {
  const [showDetails, setShowDetails] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([
    { id: "symbol", desc: false },
  ]);
  const [rowSelection, setRowSelection] = useState({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 1000,
  });
  const hiddenColumns: VisibilityState = { investment: false, LTP: false };
  const [columnVisibility, setColumnVisibility] = useColumnVisibility(
    "holdings",
    hiddenColumns,
  );
  const [editHoldingDialogOpen, setEditHoldingDialogOpen] = useState(false);
  const [selectedPortfolioSecurity, setSelectedPortfolioSecurity] =
    useState<PortfolioHolding>(securities[0]);

  const columns = useMemo(
    () =>
      getHoldingsConsolidatedColumns({
        portfolios,
        showDetails,
        onEdit: (security) => {
          setSelectedPortfolioSecurity(security);
          setEditHoldingDialogOpen(true);
        },
      }),
    [portfolios, showDetails],
  );

  const table = useReactTable({
    data: securities,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    getRowId: (row) => row.universeSecurityId.toString(),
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
      <Tabs defaultValue="outline" className="w-full h-full">
        <div className="flex flex-col h-auto md:h-[calc(100dvh-137px)]">
          <div className="flex items-center justify-between pb-2 gap-1">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px]"
            />
            <div className="flex flex-row gap-1">
              <TableColumnSort table={table} />
              <TableColumnSelect table={table} />
              <div className="hidden sm:block">
                <Button
                  variant="outline"
                  onClick={() => setShowDetails(!showDetails)}
                >
                  <Eye />
                </Button>
              </div>
            </div>
          </div>
          <TabsContent
            value="outline"
            className="flex flex-col gap-4 h-full min-h-0"
          >
            <DataTable
              data={securities}
              table={table}
              columns={columns}
              skipPagination={true}
            />
          </TabsContent>
        </div>
      </Tabs>
      <HoldingsEditDialog
        security={selectedPortfolioSecurity}
        open={editHoldingDialogOpen}
        onOpenChange={setEditHoldingDialogOpen}
      />
    </>
  );
}
