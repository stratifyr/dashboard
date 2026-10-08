"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Box, SquarePen, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
import { formatINR } from "@/lib/utils";
import {
  industryColumn,
  investedColumn,
  ltpColumn,
  plColumn,
  SymbolCell,
  valueColumn,
} from "@/components/dashboard/table-columns";

export function getHoldingsConsolidatedColumns({
  portfolios,
  showDetails,
  onEdit,
}: {
  portfolios: Portfolio[];
  showDetails: boolean;
  onEdit: (security: PortfolioHolding) => void;
}): ColumnDef<PortfolioHolding>[] {
  return [
    {
      accessorKey: "symbol",
      header: () => <span className="pl-15">Name</span>,
      cell: ({ row }) => (
        <SymbolCell
          symbol={row.original.symbol}
          name={row.original.name}
          showDetails={showDetails}
          nameClassName="text-muted-foreground small hidden sm:block"
        >
          <div className="flex flex-row gap-2 items-center text-left">
            <Label>{row.original.symbol}</Label>
          </div>
          <div className="flex flex-row gap-1 items-center text-left">
            <Badge variant="ghost" className="text-left">
              <Box />
              {row.original.quantity}
              <XIcon />
              {formatINR(Number(row.original.averagePrice))}
            </Badge>
            <Button
              variant="ghost"
              onClick={() => onEdit(row.original)}
              className="w-5 h-5 text-muted-foreground"
            >
              <SquarePen />
            </Button>
          </div>
        </SymbolCell>
      ),
      enableHiding: false,
      enableSorting: true,
    },
    industryColumn<PortfolioHolding>(),
    investedColumn<PortfolioHolding>({
      showDetails,
      getTotalInvestment: () =>
        portfolios.reduce((sum, p) => sum + p.invested + p.cashBalance, 0),
    }),
    valueColumn<PortfolioHolding>({ showDetails }),
    plColumn<PortfolioHolding>({ showDetails }),
    ltpColumn<PortfolioHolding>({ showDetails, badgeAlways: true }),
  ];
}
