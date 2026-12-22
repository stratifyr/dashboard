import { IconChevronDown } from "@tabler/icons-react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  ArrowUpDown,
  Box,
  MoreVerticalIcon,
  SquarePen,
  XIcon,
} from "lucide-react";

import type { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
import { cn } from "@/lib/utils";

import type { HoldingsTableDialog } from "@/components/(dashboard)/portfolios/holdings/holdings-table-dialogs";
import { RankBadge } from "@/components/(dashboard)/portfolios/rank-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";

type GetHoldingsColumnsOptions = {
  portfolio: Portfolio;
  formatAmount: (holding: PortfolioHolding, value: number) => string;
  onDialogAction: (
    dialog: HoldingsTableDialog,
    holding: PortfolioHolding,
  ) => void;
};

export function getHoldingsColumns({
  portfolio,
  formatAmount,
  onDialogAction,
}: GetHoldingsColumnsOptions): ColumnDef<PortfolioHolding>[] {
  return [
    {
      accessorKey: "Rank",
      meta: { className: "text-center" },
      header: () => <span>Rank</span>,

      cell: ({ row }) => {
        return (
          <div className="flex flex-col items-center gap-2">
            <Badge
              variant="outline"
              className={`
                rounded-full w-[30px] font-semibold
              ${
                row.original.zRank <= (portfolio.strategy?.noOfHoldings ?? 0)
                  ? "bg-profit/10 text-profit"
                  : row.original.zRank <=
                      Math.floor(portfolio.universe.size / 5)
                    ? "bg-yellow-50 text-yellow-700"
                    : "bg-loss/10 text-loss"
              }`}
            >
              {row.original.zRank}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {row.original.zScore}
            </span>
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const rankA = rowA.original.zRank;
        const rankB = rowB.original.zRank;

        return rankA - rankB;
      },
      enableHiding: false,
    },
    {
      accessorKey: "symbol",
      header: () => <span className="pl-0 sm:pl-16">Name</span>,
      cell: ({ row }) => (
        <div className="flex flex-row items-center">
          <Avatar className="hidden sm:block mx-3">
            <AvatarImage
              src={`/securities/${row.original.symbol}.svg`}
              alt={row.original.name}
            />
            <AvatarFallback className="rounded-lg">
              {row.original.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="flex flex-col gap-2 sm:pl-2">
            <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-1 items-start">
              {/* Row with zRank and Symbol */}
              <div className="flex flex-row gap-2 items-center text-left">
                <RankBadge
                  rank={row.original.zRank}
                  noOfHoldings={portfolio.strategy?.noOfHoldings}
                  universeLength={portfolio.universe.size}
                />
                <Label>{row.original.symbol}</Label>
              </div>

              {/* Row with Quantity and Average Price */}
              <div className="flex flex-row gap-1.5 sm:gap-1 items-center text-left">
                <Badge variant="ghost" className="text-left">
                  <Box />
                  {row.original.quantity}
                  <XIcon />
                  {formatAmount(
                    row.original,
                    Number(row.original.averagePrice),
                  )}
                </Badge>
                <Button
                  variant="ghost"
                  onClick={() => onDialogAction("edit", row.original)}
                  className="w-5 h-5 text-muted-foreground"
                >
                  <SquarePen />
                </Button>
              </div>
            </div>

            <Label className="text-muted-foreground small hidden sm:block">
              {row.original.name}
            </Label>
          </div>
        </div>
      ),
      enableHiding: false,
      enableSorting: true,
    },
    {
      accessorKey: "industry",
      meta: { className: "text-center" },
      header: ({ column }) => {
        const uniqueIndustries = Array.from(
          new Set(column.getFacetedUniqueValues().keys()),
        ).sort();

        return (
          <div className="mx-auto flex w-full max-w-[150px] justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  Industry
                  <IconChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-70">
                <DropdownMenuCheckboxItem
                  key="all"
                  checked={!column.getFilterValue()}
                  onCheckedChange={() => column.setFilterValue(undefined)}
                >
                  All
                </DropdownMenuCheckboxItem>
                {uniqueIndustries.map((industry) => (
                  <DropdownMenuCheckboxItem
                    key={industry}
                    checked={column.getFilterValue() === industry}
                    onCheckedChange={(checked) =>
                      column.setFilterValue(checked ? industry : undefined)
                    }
                  >
                    <Badge
                      variant="outline"
                      className="text-muted-foreground px-1.5"
                    >
                      {industry}
                    </Badge>
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
      cell: ({ row }) => (
        <div className="mx-auto flex w-full max-w-[150px] justify-center">
          <Badge variant="outline" className="text-muted-foreground px-1.5">
            {row.original.industry}
          </Badge>
        </div>
      ),
      filterFn: (row, columnId, filterValue) => {
        return row.getValue(columnId) === filterValue;
      },
      enableSorting: false,
    },
    {
      accessorKey: "value",
      meta: { className: "text-center" },
      header: () => (
        <div className="mx-auto flex w-full max-w-[150px] justify-center">
          Value
        </div>
      ),
      cell: ({ row }) => {
        const percent = row.original.currentAllocation;

        const formattedInvested = formatAmount(
          row.original,
          row.original.invested,
        );
        const formattedValue = formatAmount(
          row.original,
          row.original.marketValue,
        );

        const formattedPercent =
          percent > 0 ? `${percent.toFixed(2)}%` : "0.00%";

        return (
          <div className="mx-auto flex w-full max-w-[150px] flex-col gap-1">
            <div className="flex flex-row items-center justify-center gap-1">
              <span>{formattedValue}</span>
              <span>({formattedPercent})</span>
            </div>

            <div className="flex flex-row items-center justify-center text-xs gap-1">
              <div className="flex items-center gap-1">
                <span className="text-muted-foreground">Invested </span>
                <span>{formattedInvested}</span>
              </div>
            </div>
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const valueA = rowA.original.marketValue;
        const valueB = rowB.original.marketValue;
        return valueA - valueB;
      },
      enableSorting: true,
    },
    {
      accessorKey: "P&L",
      meta: { className: "text-center" },
      header: () => (
        <div className="mx-auto flex w-full max-w-[150px] justify-center">
          P&amp;L
        </div>
      ),
      cell: ({ row }) => {
        const ltp = row.original.ltp;
        const prevClose = row.original.previousClose;

        const formattedLTP = formatAmount(row.original, ltp);

        const ltpPercent = ((ltp - prevClose) / prevClose) * 100;

        const formattedLTPPercent =
          prevClose > 0
            ? `${ltpPercent >= 0 ? "+" : ""}${ltpPercent.toFixed(2)}%`
            : "N/A";

        const pl = row.original.pl;
        const invested = row.original.invested;

        const formattedPL = formatAmount(row.original, pl);

        const plPercent = (pl / invested) * 100;

        const formattedPLPercent =
          invested > 0
            ? `${plPercent >= 0 ? "+" : ""}${plPercent.toFixed(2)}%`
            : "0.00%";

        return (
          <div className="mx-auto flex w-full max-w-[150px] flex-col gap-1">
            <div className="flex flex-row items-center justify-center gap-1">
              <span
                className={
                  plPercent
                    ? plPercent >= 0
                      ? "text-profit"
                      : "text-loss"
                    : ""
                }
              >
                {formattedPL}
              </span>
              <span
                className={
                  plPercent
                    ? plPercent >= 0
                      ? "text-profit font-semibold"
                      : "text-loss font-semibold"
                    : "font-semibold"
                }
              >
                ({formattedPLPercent})
              </span>
            </div>

            <div className="flex flex-row items-center justify-center text-xs gap-1">
              <div className="flex items-center gap-1">
                <span className="text-muted-foreground">LTP</span>
                <span
                  className={
                    ltpPercent
                      ? ltpPercent >= 0
                        ? "text-profit"
                        : "text-loss"
                      : ""
                  }
                >
                  {formattedLTP}
                </span>
              </div>
              <span
                className={
                  ltpPercent
                    ? ltpPercent >= 0
                      ? "text-profit"
                      : "text-loss"
                    : ""
                }
              >
                ({formattedLTPPercent})
              </span>
            </div>
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const valueA = rowA.original.pl;
        const valueB = rowB.original.pl;
        return valueA - valueB;
      },
      enableSorting: true,
    },
    {
      accessorKey: "LTP",
      meta: { className: "hidden md:table-cell text-center" },
      header: ({ column }) => {
        return (
          <div className="mx-auto flex w-full max-w-[150px] justify-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
              className="flex items-center gap-1.5"
            >
              <ArrowUpDown className="h-4 w-4 text-muted-foreground opacity-50" />
              LTP
            </Button>
          </div>
        );
      },
      cell: ({ row }) => {
        const ltp = row.original.ltp;
        const prevClose = row.original.previousClose;

        const formattedPrice = formatAmount(row.original, ltp);

        const percentChange = ((ltp - prevClose) / prevClose) * 100;

        const formattedChange =
          prevClose > 0
            ? `${percentChange >= 0 ? "+" : ""}${percentChange.toFixed(2)}%`
            : "N/A";

        return (
          <div className="mx-auto flex w-full max-w-[150px] flex-col items-center gap-2">
            <Label className={percentChange >= 0 ? "text-profit" : "text-loss"}>
              {formattedPrice}
            </Label>
            <Badge
              className={percentChange >= 0 ? "text-profit" : "text-loss"}
              variant="ghost"
            >
              {formattedChange}
            </Badge>
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const ltpA = rowA.original.ltp;
        const prevCloseA = rowA.original.previousClose;
        const ltpB = rowB.original.ltp;
        const prevCloseB = rowB.original.previousClose;

        const percentChangeA =
          prevCloseA > 0 ? ((ltpA - prevCloseA) / prevCloseA) * 100 : 0;
        const percentChangeB =
          prevCloseB > 0 ? ((ltpB - prevCloseB) / prevCloseB) * 100 : 0;

        return percentChangeA - percentChangeB;
      },
      enableSorting: true,
      enableHiding: false,
    },
    {
      id: "actions",
      meta: { className: "text-right" },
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
          <div className="flex justify-end">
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
                    onSelect={() => onDialogAction("add-units", row.original)}
                  >
                    Add Units
                  </DropdownMenuItem>
                )}
                {canSellUnits && (
                  <>
                    <DropdownMenuItem
                      onSelect={() =>
                        onDialogAction("sell-units", row.original)
                      }
                    >
                      Sell Units
                    </DropdownMenuItem>
                    {hasReplaceSuggestion && (
                      <DropdownMenuItem
                        onSelect={() => onDialogAction("replace", row.original)}
                        className={cn(mustReplace && "animate-pulse bg-muted")}
                      >
                        Replace
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() => onDialogAction("exit", row.original)}
                    >
                      Exit
                    </DropdownMenuItem>
                  </>
                )}
                {canDeleteHolding && (
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => onDialogAction("delete", row.original)}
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
