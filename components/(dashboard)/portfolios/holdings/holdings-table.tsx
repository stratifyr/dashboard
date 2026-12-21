"use client";

import { useState } from "react";

import { IndianRupee } from "lucide-react";

import { useDataTable } from "@/lib/hooks/use-data-table";
import type { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
import type { Universe } from "@/lib/types/universe";
import { formatCurrency } from "@/lib/utils";

import { HoldingsAddCombobox } from "@/components/(dashboard)/portfolios/holdings/holdings-add-combobox";
import { getHoldingsColumns } from "@/components/(dashboard)/portfolios/holdings/holdings-table-columns";
import {
  type HoldingsTableDialog,
  HoldingsTableDialogs,
} from "@/components/(dashboard)/portfolios/holdings/holdings-table-dialogs";
import { DataTable } from "@/components/data-table";
import { DataTableToolbar } from "@/components/data-table-toolbar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Toggle } from "@/components/ui/toggle";

type HoldingsTableProps = {
  portfolio: Portfolio;
  universe: Universe;
};

export function HoldingsTable({ portfolio, universe }: HoldingsTableProps) {
  const [showINR, setShowINR] = useState(false);
  const hasUSDHoldings = (portfolio.holdings ?? []).some(
    (holding) => holding.currency === "USD",
  );

  const [dialog, setDialog] = useState<HoldingsTableDialog | null>(null);
  const [selectedPortfolioSecurity, setSelectedPortfolioSecurity] =
    useState<PortfolioHolding | null>(portfolio.holdings?.[0] ?? null);

  const formatAmount = (holding: PortfolioHolding, value: number) =>
    showINR && holding.currency === "USD"
      ? formatCurrency(Number(value) * (Number(holding.forexRate) || 1), "INR")
      : formatCurrency(Number(value), holding.currency);

  const handleDialogAction = (
    nextDialog: HoldingsTableDialog,
    holding: PortfolioHolding,
  ) => {
    setSelectedPortfolioSecurity(holding);
    setDialog(nextDialog);
  };

  const columns = getHoldingsColumns({
    portfolio,
    formatAmount,
    onDialogAction: handleDialogAction,
  });

  const holdings = portfolio.holdings ?? [];
  const table = useDataTable({
    data: holdings,
    columns,
    getRowId: (row) => row.universeSecurityId.toString(),
    initialSorting: [{ id: "Rank", desc: false }],
    visibilityKey: "holdings",
    hiddenColumns: {
      Rank: false,
      investment: false,
      LTP: false,
    },
  });

  return (
    <>
      <Tabs defaultValue="outline" className="w-full h-full">
        <div className="flex flex-col h-auto md:h-[calc(100dvh-128px)]">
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
              <HoldingsAddCombobox
                portfolio={portfolio}
                universe={universe.universeSecurities}
              />
            </DataTableToolbar>
          </div>
          <TabsContent
            value="outline"
            className="flex flex-col gap-4 h-full min-h-0"
          >
            <DataTable
              data={holdings}
              table={table}
              columns={columns}
              skipPagination={true}
            />
          </TabsContent>
        </div>
      </Tabs>
      <HoldingsTableDialogs
        portfolio={portfolio}
        universe={universe}
        security={selectedPortfolioSecurity}
        dialog={dialog}
        onDialogChange={setDialog}
      />
    </>
  );
}
