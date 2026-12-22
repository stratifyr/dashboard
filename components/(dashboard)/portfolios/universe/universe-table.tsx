"use client";

import { useState } from "react";

import type { VisibilityState } from "@tanstack/react-table";

import { type Breakpoint, useBreakpoint } from "@/lib/hooks/use-breakpoint";
import { useDataTable } from "@/lib/hooks/use-data-table";
import type { Security } from "@/lib/types/security";
import type { Strategy } from "@/lib/types/strategy";
import type { Universe } from "@/lib/types/universe";
import type { UniverseSecurity } from "@/lib/types/universe-security";

import { UniverseAddSecurityCombobox } from "@/components/(dashboard)/portfolios/universe/universe-add-security-combobox";
import { UniverseDeleteSecurityForm } from "@/components/(dashboard)/portfolios/universe/universe-delete-security-form";
import { getUniverseColumns } from "@/components/(dashboard)/portfolios/universe/universe-table-columns";
import { DataTable } from "@/components/data-table";
import { DataTableToolbar } from "@/components/data-table-toolbar";
import { FormDialog } from "@/components/form-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent } from "@/components/ui/tabs";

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
  const breakpoint = useBreakpoint();
  const [deleteSecurityDialogOpen, setDeleteSecurityDialogOpen] =
    useState(false);
  const [selectedSecurity, setSelectedSecurity] =
    useState<UniverseSecurity | null>(null);

  const metricColumnIds = strategy.strategyMetrics.map((metric) => metric.name);
  const selectableColumnIds = ["industry", "LTP", ...metricColumnIds];
  const maxSelectedColumns = MAX_SELECTED_COLUMNS[breakpoint];

  const columns = getUniverseColumns({
    universe,
    strategy,
    securities,
    onRemoveSecurity: (security) => {
      setSelectedSecurity(security);
      setDeleteSecurityDialogOpen(true);
    },
  });

  const table = useDataTable({
    data: universe.universeSecurities,
    columns,
    getRowId: (row) => row.id.toString(),
    initialSorting: [{ id: "Rank", desc: false }],
    visibilityKey: `portfolios/${universe.portfolioId}/universe-${breakpoint}`,
    hiddenColumns: getColumnVisibilityDefaults(breakpoint, metricColumnIds),
  });

  return (
    <>
      <Tabs
        defaultValue="outline"
        className="flex min-h-0 w-full flex-1 flex-col"
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-1 pb-2">
            <Label htmlFor="universe-search" className="sr-only">
              Search universe
            </Label>
            <Input
              id="universe-search"
              type="search"
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="min-w-32 flex-1 sm:max-w-[300px]"
            />
            <DataTableToolbar
              table={table}
              className="ml-auto"
              columnSelectMode="multiple"
              columnIds={selectableColumnIds}
              columnSelectMax={maxSelectedColumns}
            >
              <UniverseAddSecurityCombobox
                universe={universe}
                allSecurities={securities}
              />
            </DataTableToolbar>
          </div>
          <TabsContent
            value="outline"
            className="flex min-h-0 flex-1 flex-col gap-4"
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
      <FormDialog
        open={deleteSecurityDialogOpen}
        onOpenChange={setDeleteSecurityDialogOpen}
        title="Remove from universe"
        hiddenTitle
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[425px]"
      >
        {selectedSecurity && (
          <UniverseDeleteSecurityForm
            universe={universe}
            strategy={strategy}
            security={selectedSecurity}
            onSuccess={() => setDeleteSecurityDialogOpen(false)}
          />
        )}
      </FormDialog>
    </>
  );
}

const MAX_SELECTED_COLUMNS: Record<Breakpoint, number> = {
  base: 1,
  sm: 1,
  md: 2,
  lg: 4,
  xl: 5,
};

function getColumnVisibilityDefaults(
  breakpoint: Breakpoint,
  metricColumnIds: string[],
): VisibilityState {
  const maxSelected = MAX_SELECTED_COLUMNS[breakpoint];
  const selectableColumns = ["LTP", ...metricColumnIds, "industry"];

  return {
    Rank: false,
    ...Object.fromEntries(
      selectableColumns.map((id, index) => [id, index < maxSelected]),
    ),
  };
}
