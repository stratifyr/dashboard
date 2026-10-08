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
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { TableColumnSelect } from "@/components/TableColumnSelect";
import { TableColumnSort } from "@/components/TableColumnSort";
import { getHoldingsColumns } from "@/components/dashboard/holdings-table-columns";
import { useHoldingDialogs } from "@/components/dashboard/use-holding-dialogs";
import { HoldingsAddUnitsDialog } from "@/components/dashboard/holdings-add-units-dialog";
import { HoldingsSellUnitsDialog } from "@/components/dashboard/holdings-sell-units-dialog";
import { HoldingsReplaceDialog } from "@/components/dashboard/holdings-replace-dialog";
import { HoldingsExitDialog } from "@/components/dashboard/holdings-exit-dialog";
import { HoldingsDeleteDialog } from "@/components/dashboard/holdings-delete-dialog";
import { HoldingsEditDialog } from "@/components/dashboard/holdings-edit-dialog";
import { HoldingsAddCombobox } from "@/components/dashboard/holdings-add-combobox";
import { DataTable } from "@/components/DataTable";
import { useColumnVisibility } from "@/lib/hooks/use-column-visibility";
import { Portfolio } from "@/lib/types/portfolio";
import { Universe } from "@/lib/types/universe";

type HoldingsTableProps = {
  portfolio: Portfolio;
  universe: Universe;
};

export function HoldingsTable({ portfolio, universe }: HoldingsTableProps) {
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
  const hiddenColumns: VisibilityState = {
    Rank: false,
    investment: false,
    LTP: false,
  };
  const [columnVisibility, setColumnVisibility] = useColumnVisibility(
    "holdings",
    hiddenColumns,
  );
  const { selectedPortfolioSecurity, onAction, dialogs } =
    useHoldingDialogs(portfolio);

  const columns = useMemo(
    () =>
      getHoldingsColumns({
        portfolio,
        showDetails,
        onAction,
      }),
    [portfolio, showDetails, onAction],
  );

  const table = useReactTable({
    data: portfolio.holdings ? portfolio.holdings : [],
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
            <Label htmlFor="holdings-search" className="sr-only">
              Search holdings
            </Label>
            <Input
              id="holdings-search"
              type="search"
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px]"
            />
            <div className="flex flex-row gap-1">
              <HoldingsAddCombobox
                portfolio={portfolio}
                universe={universe.universeSecurities}
              />
              <TableColumnSort table={table} />
              <TableColumnSelect table={table} />
              <div className="hidden sm:block">
                <Button
                  variant="outline"
                  aria-label={showDetails ? "Hide details" : "Show details"}
                  onClick={() => setShowDetails(!showDetails)}
                >
                  <Eye aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
          <TabsContent
            value="outline"
            className="flex flex-col gap-4 h-full min-h-0"
          >
            <DataTable
              data={portfolio.holdings ? portfolio.holdings : []}
              table={table}
              columns={columns}
              skipPagination={true}
            />
          </TabsContent>
        </div>
      </Tabs>
      {selectedPortfolioSecurity && (
        <>
          <HoldingsAddUnitsDialog
            portfolio={portfolio}
            security={selectedPortfolioSecurity}
            open={dialogs.addUnits.open}
            onOpenChange={dialogs.addUnits.onOpenChange}
          />
          <HoldingsSellUnitsDialog
            portfolio={portfolio}
            security={selectedPortfolioSecurity}
            open={dialogs.sellUnits.open}
            onOpenChange={dialogs.sellUnits.onOpenChange}
          />
          <HoldingsReplaceDialog
            portfolio={portfolio}
            security={selectedPortfolioSecurity}
            securities={universe.universeSecurities}
            open={dialogs.replace.open}
            onOpenChange={dialogs.replace.onOpenChange}
          />
          <HoldingsExitDialog
            portfolio={portfolio}
            security={selectedPortfolioSecurity}
            open={dialogs.exit.open}
            onOpenChange={dialogs.exit.onOpenChange}
          />
          <HoldingsDeleteDialog
            portfolio={portfolio}
            security={selectedPortfolioSecurity}
            open={dialogs.delete.open}
            onOpenChange={dialogs.delete.onOpenChange}
          />
          <HoldingsEditDialog
            portfolio={portfolio}
            security={selectedPortfolioSecurity}
            open={dialogs.edit.open}
            onOpenChange={dialogs.edit.onOpenChange}
          />
        </>
      )}
    </>
  );
}
