"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { IconChevronDown } from "@tabler/icons-react";
import { ArrowUpDown } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { formatINR } from "@/lib/utils";

export function FacetedFilterHeader({
  column,
  label,
}: {
  column: Column<any, unknown>;
  label: string;
}) {
  const uniqueValues = Array.from(
    new Set(column.getFacetedUniqueValues().keys()),
  ).sort();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          {label}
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
        {uniqueValues.map((value) => (
          <DropdownMenuCheckboxItem
            key={value}
            checked={column.getFilterValue() === value}
            onCheckedChange={(checked) =>
              column.setFilterValue(checked ? value : undefined)
            }
          >
            <Badge variant="outline" className="text-muted-foreground px-1.5">
              {value}
            </Badge>
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ArrowUpDownIcon() {
  return <ArrowUpDown className="h-4 w-4 text-muted-foreground opacity-50" />;
}

export function facetedFilterColumn<TData>({
  accessorKey,
  label,
  cell,
}: {
  accessorKey: string;
  label: string;
  cell: ColumnDef<TData>["cell"];
}): ColumnDef<TData> {
  return {
    accessorKey,
    meta: { className: "hidden md:table-cell" },
    header: ({ column }) => (
      <FacetedFilterHeader column={column} label={label} />
    ),
    cell,
    filterFn: (row, columnId, filterValue) => {
      return row.getValue(columnId) === filterValue;
    },
    enableSorting: false,
  };
}

export function industryColumn<
  TData extends { industry: string },
>(): ColumnDef<TData> {
  return facetedFilterColumn<TData>({
    accessorKey: "industry",
    label: "Industry",
    cell: ({ row }) => (
      <Badge variant="outline" className="text-muted-foreground px-1.5">
        {row.original.industry}
      </Badge>
    ),
  });
}

export function rankColumn<TData extends { zRank: number; zScore: number }>({
  noOfHoldings,
  universeSize,
}: {
  noOfHoldings: number;
  universeSize: number;
}): ColumnDef<TData> {
  return {
    accessorKey: "Rank",
    header: () => (
      <span className="justify-center items-center px-2">Rank</span>
    ),
    cell: ({ row }) => (
      <div className="flex flex-col items-center gap-2">
        <Badge
          variant="outline"
          className={`
            rounded-full w-[30px] font-semibold
            ${
              row.original.zRank <= noOfHoldings
                ? "bg-green-50 text-profit"
                : row.original.zRank <= Math.floor(universeSize / 5)
                  ? "bg-yellow-50 text-yellow-700"
                  : "bg-red-50 text-loss"
            }`}
        >
          {row.original.zRank}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {row.original.zScore}
        </span>
      </div>
    ),
    sortingFn: (rowA, rowB) => rowA.original.zRank - rowB.original.zRank,
    enableHiding: false,
  };
}

export function SymbolCell({
  symbol,
  name,
  showDetails,
  avatarClassName = "hidden sm:block mx-3",
  nameClassName,
  children,
}: {
  symbol: string;
  name: string;
  showDetails: boolean;
  avatarClassName?: string;
  nameClassName: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-row items-center">
      {showDetails && (
        <Avatar className={avatarClassName}>
          <AvatarImage src={`/securities/${symbol}.svg`} alt={name} />
          <AvatarFallback className="rounded-lg">
            {name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}
      <div className="flex flex-col gap-2 sm:pl-2">
        <div className="flex flex-col sm:flex-row gap-1 sm:gap-1 items-start">
          {children}
        </div>
        {showDetails && <Label className={nameClassName}>{name}</Label>}
      </div>
    </div>
  );
}

type LtpRow = { ltp: number | string; previousClose: number | string };

export function ltpColumn<TData extends LtpRow>({
  showDetails,
  badgeAlways = false,
  plainHeader = false,
  responsive = true,
}: {
  showDetails: boolean;
  badgeAlways?: boolean;
  plainHeader?: boolean;
  responsive?: boolean;
}): ColumnDef<TData> {
  return {
    accessorKey: "LTP",
    meta: responsive ? { className: "hidden md:table-cell" } : undefined,
    header: ({ column }) =>
      plainHeader ? (
        "LTP"
      ) : (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="flex items-center gap-2"
        >
          LTP
          <ArrowUpDownIcon />
        </Button>
      ),
    cell: ({ row }) => {
      const ltp = Number(row.original.ltp);
      const prevClose = Number(row.original.previousClose);

      const formattedPrice = formatINR(ltp, { maximumFractionDigits: 2 });
      const percentChange =
        prevClose > 0 ? ((ltp - prevClose) / prevClose) * 100 : NaN;
      const formattedChange =
        prevClose > 0
          ? `${percentChange >= 0 ? "+" : ""}${percentChange.toFixed(2)}%`
          : "N/A";

      const colorClass =
        prevClose > 0 ? (percentChange >= 0 ? "text-profit" : "text-loss") : "";

      return (
        <div className="flex flex-col gap-2">
          <Label className={colorClass}>{formattedPrice}</Label>
          {(badgeAlways || showDetails) && (
            <Badge className={colorClass} variant="ghost">
              {formattedChange}
            </Badge>
          )}
        </div>
      );
    },
    sortingFn: (rowA, rowB) => {
      const prevCloseA = Number(rowA.original.previousClose);
      const prevCloseB = Number(rowB.original.previousClose);
      const percentChangeA =
        prevCloseA > 0
          ? ((Number(rowA.original.ltp) - prevCloseA) / prevCloseA) * 100
          : 0;
      const percentChangeB =
        prevCloseB > 0
          ? ((Number(rowB.original.ltp) - prevCloseB) / prevCloseB) * 100
          : 0;
      return percentChangeA - percentChangeB;
    },
    enableSorting: true,
    enableHiding: false,
  };
}

type HoldingRow = {
  invested: number;
  marketValue: number;
  currentAllocation: number;
  pl: number;
  ltp: number;
  previousClose: number;
};

export function investedColumn<TData extends { invested: number }>({
  showDetails,
  getTotalInvestment,
}: {
  showDetails: boolean;
  getTotalInvestment: () => number;
}): ColumnDef<TData> {
  return {
    accessorKey: "investment",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="flex items-center gap-1"
      >
        Invested
        <ArrowUpDownIcon />
      </Button>
    ),
    cell: ({ row }) => {
      const invested = row.original.invested;
      const totalInvestment = getTotalInvestment();
      const formattedValue = formatINR(invested, {
        maximumFractionDigits: 2,
      });
      const percent = (invested / totalInvestment) * 100;
      const formattedPercent =
        totalInvestment > 0 ? `${percent.toFixed(2)}%` : "N/A";

      return (
        <div className="flex flex-col gap-2 pl-3">
          <Label>{formattedValue}</Label>
          {showDetails && <Badge variant="ghost">{formattedPercent}</Badge>}
        </div>
      );
    },
    sortingFn: (rowA, rowB) => rowA.original.invested - rowB.original.invested,
    enableSorting: true,
    enableHiding: false,
  };
}

export function valueColumn<
  TData extends Pick<
    HoldingRow,
    "invested" | "marketValue" | "currentAllocation"
  >,
>({ showDetails }: { showDetails: boolean }): ColumnDef<TData> {
  return {
    accessorKey: "value",
    header: () => <span className="pl-15">Value</span>,
    cell: ({ row }) => {
      const invested = row.original.invested;
      const value = row.original.marketValue;
      const percent = row.original.currentAllocation;

      const formattedInvested = formatINR(invested, {
        maximumFractionDigits: 2,
      });
      const formattedValue = formatINR(value, { maximumFractionDigits: 2 });
      const formattedPercent = percent > 0 ? `${percent.toFixed(2)}%` : "0.00%";

      return (
        <div className="flex flex-col gap-1 max-w-[150px]">
          <div className="flex flex-row items-center justify-end gap-1">
            <span>{formattedValue}</span>
            <span>({formattedPercent})</span>
          </div>
          {showDetails && (
            <div className="flex flex-row items-center justify-end text-xs gap-1">
              <div className="flex items-center gap-1">
                <span className="text-muted-foreground">Invested </span>
                <span>{formattedInvested}</span>
              </div>
            </div>
          )}
        </div>
      );
    },
    sortingFn: (rowA, rowB) =>
      rowA.original.marketValue - rowB.original.marketValue,
    enableSorting: true,
  };
}

export function plColumn<
  TData extends Pick<HoldingRow, "pl" | "invested" | "ltp" | "previousClose">,
>({ showDetails }: { showDetails: boolean }): ColumnDef<TData> {
  return {
    accessorKey: "P&L",
    header: () => <span className="pl-15">P&L</span>,
    cell: ({ row }) => {
      const ltp = row.original.ltp;
      const prevClose = row.original.previousClose;

      const formattedLTP = formatINR(ltp, { maximumFractionDigits: 2 });
      const ltpPercent =
        prevClose > 0 ? ((ltp - prevClose) / prevClose) * 100 : NaN;
      const formattedLTPPercent =
        prevClose > 0
          ? `${ltpPercent >= 0 ? "+" : ""}${ltpPercent.toFixed(2)}%`
          : "N/A";

      const pl = row.original.pl;
      const invested = row.original.invested;

      const formattedPL = formatINR(pl, { maximumFractionDigits: 2 });
      const plPercent = (pl / invested) * 100;
      const formattedPLPercent =
        invested > 0
          ? `${plPercent >= 0 ? "+" : ""}${plPercent.toFixed(2)}%`
          : "0.00%";

      return (
        <div className="flex flex-col gap-1 max-w-[150px]">
          <div className="flex flex-row items-center justify-end gap-1">
            <span
              className={
                plPercent ? (plPercent >= 0 ? "text-profit" : "text-loss") : ""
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
          {showDetails && (
            <div className="flex flex-row items-center justify-end text-xs gap-1">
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
          )}
        </div>
      );
    },
    sortingFn: (rowA, rowB) => rowA.original.pl - rowB.original.pl,
    enableSorting: true,
  };
}
