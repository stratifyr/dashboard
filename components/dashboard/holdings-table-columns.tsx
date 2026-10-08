"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Box, MoreVerticalIcon, SquarePen, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
import { formatINR } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { RankBadge } from "@/components/dashboard/rank-badge";
import {
  industryColumn,
  investedColumn,
  ltpColumn,
  plColumn,
  rankColumn,
  SymbolCell,
  valueColumn,
} from "@/components/dashboard/table-columns";

export type HoldingsAction =
  "edit" | "addUnits" | "sellUnits" | "replace" | "exit" | "delete";

export function getHoldingsColumns({
  portfolio,
  showDetails,
  onAction,
}: {
  portfolio: Portfolio;
  showDetails: boolean;
  onAction: (action: HoldingsAction, security: PortfolioHolding) => void;
}): ColumnDef<PortfolioHolding>[] {
  return [
    rankColumn<PortfolioHolding>({
      noOfHoldings: portfolio.strategy?.noOfHoldings ?? 0,
      universeSize: portfolio.universe.size,
    }),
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
            <RankBadge
              rank={row.original.zRank}
              noOfHoldings={portfolio.strategy?.noOfHoldings}
              universeLength={portfolio.universe.size}
            />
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
              onClick={() => onAction("edit", row.original)}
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
      getTotalInvestment: () => portfolio.invested + portfolio.cashBalance,
    }),
    valueColumn<PortfolioHolding>({ showDetails }),
    plColumn<PortfolioHolding>({ showDetails }),
    ltpColumn<PortfolioHolding>({ showDetails, badgeAlways: true }),
    {
      id: "actions",
      cell: ({ row }) => {
        const canAddUnits =
          Number(row.original.ltp) <= Number(portfolio.cashBalance);
        const canSellUnits = (row.original.quantity ?? 0) > 0;
        const canDeleteHolding = row.original.quantity === 0;
        const hasBuySuggestion =
          row.original.suggestions &&
          row.original.suggestions.some((s) => s.type === "BUY");
        const hasReplaceSuggestion =
          row.original.suggestions &&
          row.original.suggestions.some((s) => s.type === "REPLACE");
        const mustReplace =
          row.original.zRank >
          Math.floor((portfolio.strategy?.noOfHoldings ?? 0) * 2);

        return (
          <div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className={cn(
                    "flex size-8 text-muted-foreground data-[state=open]:bg-muted w-6.5 h-6.5",
                    (hasBuySuggestion ||
                      (hasReplaceSuggestion && mustReplace)) &&
                      "animate-pulse border bg-muted",
                  )}
                >
                  <MoreVerticalIcon />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {canAddUnits && (
                  <DropdownMenuItem
                    className={
                      hasBuySuggestion ? cn("animate-pulse bg-muted") : ""
                    }
                    onSelect={() => onAction("addUnits", row.original)}
                  >
                    Add Units
                  </DropdownMenuItem>
                )}
                {canSellUnits && (
                  <>
                    <DropdownMenuItem
                      onSelect={() => onAction("sellUnits", row.original)}
                    >
                      Sell Units
                    </DropdownMenuItem>
                    {hasReplaceSuggestion && (
                      <DropdownMenuItem
                        onSelect={() => onAction("replace", row.original)}
                        className={cn(mustReplace && "animate-pulse bg-muted")}
                      >
                        Replace
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() => onAction("exit", row.original)}
                    >
                      Exit
                    </DropdownMenuItem>
                  </>
                )}
                {canDeleteHolding && (
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => onAction("delete", row.original)}
                  >
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
      enableHiding: false,
    },
  ];
}
