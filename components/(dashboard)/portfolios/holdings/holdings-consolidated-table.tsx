"use client";

import { useState } from "react";

import type { VisibilityState } from "@tanstack/react-table";
import { IndianRupee } from "lucide-react";

import { type Breakpoint, useBreakpoint } from "@/lib/hooks/use-breakpoint";
import { useDataTable } from "@/lib/hooks/use-data-table";
import type { PortfolioHolding } from "@/lib/types/portfolio";
import { formatCurrency } from "@/lib/utils";

import { getHoldingsConsolidatedColumns } from "@/components/(dashboard)/portfolios/holdings/holdings-consolidated-table-columns";
import { HoldingsEditQtyForm } from "@/components/(dashboard)/portfolios/holdings/holdings-edit-qty-form";
import { DataTable } from "@/components/data-table";
import { DataTableToolbar } from "@/components/data-table-toolbar";
import { FormDialog } from "@/components/form-dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Toggle } from "@/components/ui/toggle";

type HoldingsConsolidatedTableProps = {
  securities: PortfolioHolding[];
};

export function HoldingsConsolidatedTable({
  securities,
}: HoldingsConsolidatedTableProps) {
  const [showINR, setShowINR] = useState(false);
  const breakpoint = useBreakpoint();
  const hasUSDHoldings = securities.some(
    (holding) => holding.currency === "USD",
  );

  const formatAmount = (holding: PortfolioHolding, value: number) =>
    showINR && holding.currency === "USD"
      ? formatCurrency(Number(value) * (Number(holding.forexRate) || 1), "INR")
      : formatCurrency(Number(value), holding.currency);

  const [editHoldingDialogOpen, setEditHoldingDialogOpen] = useState(false);
  const [selectedPortfolioSecurity, setSelectedPortfolioSecurity] =
    useState<PortfolioHolding>(securities[0]);

  const columns = getHoldingsConsolidatedColumns({
    formatAmount,
    onEditHolding: (holding) => {
      setSelectedPortfolioSecurity(holding);
      setEditHoldingDialogOpen(true);
    },
  });

  const table = useDataTable({
    data: securities,
    columns,
    getRowId: (row) => row.universeSecurityId.toString(),
    initialSorting: [{ id: "symbol", desc: false }],
    visibilityKey: `holdings-${breakpoint}`,
    hiddenColumns: COLUMN_VISIBILITY_DEFAULTS[breakpoint],
  });

  return (
    <>
      <Tabs
        defaultValue="outline"
        className="flex min-h-0 w-full flex-1 flex-col"
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-1 pb-2">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="min-w-32 flex-1 sm:max-w-[300px]"
            />
            <DataTableToolbar
              table={table}
              className="ml-auto"
              columnSelectMode={
                breakpoint === "base" ||
                breakpoint === "sm" ||
                breakpoint === "md"
                  ? "single"
                  : "none"
              }
              columnIds={SINGLE_METRIC_COLUMN_IDS}
            >
              {hasUSDHoldings && (
                <Toggle
                  title="Show USD holdings in INR"
                  aria-label="Show USD holdings in INR"
                  variant="outline"
                  pressed={showINR}
                  onPressedChange={setShowINR}
                >
                  <IndianRupee />
                </Toggle>
              )}
            </DataTableToolbar>
          </div>
          <TabsContent
            value="outline"
            className="flex min-h-0 flex-1 flex-col gap-4"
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
      <FormDialog
        open={editHoldingDialogOpen}
        onOpenChange={setEditHoldingDialogOpen}
        title="Edit Holding"
        hiddenTitle
      >
        <HoldingsEditQtyForm
          security={selectedPortfolioSecurity}
          onSuccess={() => setEditHoldingDialogOpen(false)}
        />
      </FormDialog>
    </>
  );
}

const SINGLE_METRIC_COLUMN_IDS = ["value", "P&L"];

const COLUMN_VISIBILITY_DEFAULTS: Record<Breakpoint, VisibilityState> = {
  base: { industry: false, value: false, LTP: false },
  sm: { industry: false, value: false, LTP: false },
  md: { industry: false, value: false, LTP: false },
  lg: { industry: false, LTP: false },
  xl: { LTP: false },
};
