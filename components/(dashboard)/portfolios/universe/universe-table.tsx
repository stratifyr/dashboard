"use client";

import { useState } from "react";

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
  const [deleteSecurityDialogOpen, setDeleteSecurityDialogOpen] =
    useState(false);
  const [selectedSecurity, setSelectedSecurity] =
    useState<UniverseSecurity | null>(null);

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
    visibilityKey: `portfolios/${universe.portfolioId}/universe`,
    hiddenColumns: { Rank: false, industry: false },
  });

  return (
    <>
      <Tabs defaultValue="outline" className="w-full h-full flex-col">
        <div className="flex flex-col h-auto md:h-[calc(100dvh-125px)]">
          <div className="flex justify-between pb-2 gap-1">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px]"
            />
            <DataTableToolbar table={table}>
              <UniverseAddSecurityCombobox
                universe={universe}
                allSecurities={securities}
              />
            </DataTableToolbar>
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
      <FormDialog
        open={deleteSecurityDialogOpen}
        onOpenChange={setDeleteSecurityDialogOpen}
        title="Remove from universe"
        hiddenTitle
        className="sm:max-w-[425px]"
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
