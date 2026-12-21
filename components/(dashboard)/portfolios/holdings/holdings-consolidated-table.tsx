"use client";

import { useState } from "react";

import { IndianRupee } from "lucide-react";

import { useDataTable } from "@/lib/hooks/use-data-table";
import type { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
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
  portfolios: Portfolio[];
  securities: PortfolioHolding[];
};

export function HoldingsConsolidatedTable({
  portfolios,
  securities,
}: HoldingsConsolidatedTableProps) {
  const [showINR, setShowINR] = useState(false);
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
    portfolios,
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
    visibilityKey: "holdings",
    hiddenColumns: { investment: false, LTP: false },
  });

  return (
    <>
      <Tabs defaultValue="outline" className="w-full h-full">
        <div className="flex flex-col h-auto md:h-[calc(100dvh-128px)]">
          <div className="flex items-center justify-between pb-2 gap-1">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px]"
            />
            <DataTableToolbar table={table}>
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
