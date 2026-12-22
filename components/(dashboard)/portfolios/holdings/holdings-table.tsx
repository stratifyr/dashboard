"use client";

import { useState } from "react";

import type { VisibilityState } from "@tanstack/react-table";
import { IndianRupee } from "lucide-react";

import { type Breakpoint, useBreakpoint } from "@/lib/hooks/use-breakpoint";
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
  const breakpoint = useBreakpoint();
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
            <Label htmlFor="holdings-search" className="sr-only">
              Search holdings
            </Label>
            <Input
              id="holdings-search"
              type="search"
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
              <HoldingsAddCombobox
                portfolio={portfolio}
                universe={universe.universeSecurities}
              />
            </DataTableToolbar>
          </div>
          <TabsContent
            value="outline"
            className="flex min-h-0 flex-1 flex-col gap-4"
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

const SINGLE_METRIC_COLUMN_IDS = ["value", "P&L"];

const COLUMN_VISIBILITY_DEFAULTS: Record<Breakpoint, VisibilityState> = {
  base: { Rank: false, industry: false, value: false, LTP: false },
  sm: { Rank: false, industry: false, value: false, LTP: false },
  md: { Rank: false, industry: false, value: false, LTP: false },
  lg: { Rank: false, industry: false, LTP: false },
  xl: { Rank: false, LTP: false },
};
