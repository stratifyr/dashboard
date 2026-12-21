import type { ColumnDef } from "@tanstack/react-table";
import {
  Box,
  Droplet,
  Gauge,
  TrendingUp,
  TrendingUpDown,
  XIcon,
} from "lucide-react";

import type { Metric } from "@/lib/types/metric";
import type { Security, SecurityHolding } from "@/lib/types/security";
import { formatCurrency, formatVolume } from "@/lib/utils";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";

type GetSecuritiesColumnsOptions = {
  metrics: Metric[];
  holdingsBySymbol: Map<string, SecurityHolding>;
};

export function getSecuritiesColumns({
  metrics,
  holdingsBySymbol,
}: GetSecuritiesColumnsOptions): ColumnDef<Security>[] {
  const metricColumns = (metrics: Metric[]): ColumnDef<Security>[] =>
    metrics.map((metric) => ({
      accessorKey: metric.name,
      meta: { className: "hidden md:table-cell" },
      header: () => {
        const [name, subscript] = metric.name.split("_");

        return (
          <div className="flex justify-left gap-2 pl-3">
            <span>
              {name}
              <sub>{subscript}</sub>
            </span>
            <Badge className="p-1" variant="outline">
              {metric.indicator === "Trend" ? (
                <TrendingUp className="size-3" />
              ) : metric.indicator === "Momentum" ? (
                <Gauge className="size-3" />
              ) : metric.indicator === "Volume" ? (
                <Droplet className="size-3" />
              ) : metric.indicator === "Volatility" ? (
                <TrendingUpDown className="size-3" />
              ) : (
                <span />
              )}
            </Badge>
          </div>
        );
      },
      cell: ({ row }) => {
        if (!row.original.marketData) {
          return <Label className="text-muted-foreground">-</Label>;
        }

        const metricData = row.original.marketData.metrics.find(
          (m) => m.id === metric.id,
        );

        if (!metricData) {
          return <Label className="text-muted-foreground">-</Label>;
        }

        const { value, normalizedValue } = metricData;
        const { type } = metric;

        const numValue = Number(value);

        let colorClass = "text-foreground";
        let formattedValue: string;

        if (type === "SMA") {
          colorClass =
            Number(row.original.ltp) > numValue ? "text-profit" : "text-loss";
          formattedValue = formatCurrency(numValue, row.original.currency);
        } else if (type === "ROC") {
          formattedValue = `${numValue > 0 ? "+" : ""}${numValue.toFixed(2)}%`;
          colorClass = numValue > 0 ? "text-profit" : "text-loss";
        } else if (type === "VMA") {
          formattedValue = formatVolume(numValue);
          colorClass =
            Number(row.original.marketData.volume) > numValue
              ? "text-profit"
              : "text-loss";
        } else {
          formattedValue = formatCurrency(numValue, row.original.currency);
        }

        return (
          <div className="flex flex-col gap-2 pl-4">
            <Label className={colorClass}>{formattedValue}</Label>
            <Badge variant="ghost" className={colorClass}>
              {normalizedValue.toFixed(2)}
            </Badge>
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const metricA =
          rowA.original.marketData &&
          rowA.original.marketData.metrics.find((m) => m.id === metric.id);
        const metricB =
          rowB.original.marketData &&
          rowB.original.marketData.metrics.find((m) => m.id === metric.id);

        return (
          Number(metricA?.normalizedValue) - Number(metricB?.normalizedValue)
        );
      },
      enableHiding: true,
      enableSorting: true,
    }));

  return [
    {
      accessorKey: "symbol",
      header: () => <span className="pl-15">Name</span>,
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
            <div className="flex flex-col sm:flex-row gap-1 sm:gap-1 items-start">
              <div className="flex flex-row gap-2 items-center text-left">
                <Label>{row.original.symbol}</Label>
                {(() => {
                  const holding = holdingsBySymbol.get(row.original.symbol);

                  return (
                    holding && (
                      <Badge variant="ghost" className="text-left">
                        <Box />
                        {holding.quantity}
                        <XIcon />
                        {formatCurrency(holding.averagePrice, holding.currency)}
                      </Badge>
                    )
                  );
                })()}
              </div>
            </div>
            <Label className="text-muted-foreground max-w-[250px] truncate block">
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
      meta: { className: "hidden md:table-cell" },
      header: "Industry",
      cell: ({ row }) => (
        <Badge variant="outline" className="text-muted-foreground px-1.5">
          {row.original.industry}
        </Badge>
      ),
      enableSorting: false,
    },
    {
      accessorKey: "marketCap",
      header: "Market Cap (₹ Cr)",
      cell: ({ row }) => {
        const ltp = Number(row.original.ltp) || 0;
        const freeFloatShares = Number(row.original.freeFloatShares) || 0;
        const volume = Number(row.original.volume) || 0;

        const marketCap = ltp * freeFloatShares;
        const marketCapCrores = marketCap / 1e7;

        const turnover = ltp * volume;
        const turnoverCrores = turnover / 1e7;

        const formattedMarketCap = new Intl.NumberFormat("en-IN", {
          maximumFractionDigits: 0,
        }).format(marketCapCrores);

        const formattedTurnover = new Intl.NumberFormat("en-IN", {
          maximumFractionDigits: 2,
        }).format(turnoverCrores);

        return (
          <div className="flex gap-2 pl-3 items-center">
            <div>
              <div className="flex flex-col items-center gap-2">
                {marketCap > 0 ? (
                  <Label>₹{formattedMarketCap}</Label>
                ) : (
                  <Label>N/A</Label>
                )}

                <Badge variant="ghost" className="pl-2 text-muted-foreground">
                  Turnover:{" "}
                  {turnover > 0 ? (
                    <Label>₹{formattedTurnover}</Label>
                  ) : (
                    <Label>N/A</Label>
                  )}
                </Badge>
              </div>
            </div>
          </div>
        );
      },

      sortingFn: (rowA, rowB) => {
        const marketCapA =
          (Number(rowA.original.ltp) || 0) *
          (Number(rowA.original.freeFloatShares) || 0);

        const marketCapB =
          (Number(rowB.original.ltp) || 0) *
          (Number(rowB.original.freeFloatShares) || 0);

        return marketCapA - marketCapB;
      },

      enableSorting: true,
      enableHiding: false,
    },
    {
      accessorKey: "LTP",
      header: "LTP",
      cell: ({ row }) => {
        const ltp = parseFloat(row.original.ltp);
        const prevClose = parseFloat(row.original.previousClose);

        const formattedPrice = formatCurrency(ltp, row.original.currency);

        const percentChange = ((ltp - prevClose) / prevClose) * 100;

        const formattedChange =
          prevClose > 0
            ? `${percentChange >= 0 ? "+" : ""}${percentChange.toFixed(2)}%`
            : "N/A";

        return (
          <div className="flex flex-col gap-2">
            <Label
              className={
                percentChange
                  ? percentChange >= 0
                    ? "text-profit"
                    : "text-loss"
                  : ""
              }
            >
              {formattedPrice}
            </Label>
            <Badge
              className={
                percentChange
                  ? percentChange >= 0
                    ? "text-profit"
                    : "text-loss"
                  : ""
              }
              variant="ghost"
            >
              {formattedChange}
            </Badge>
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const ltpA = parseFloat(rowA.original.ltp);
        const prevCloseA = parseFloat(rowA.original.previousClose);
        const ltpB = parseFloat(rowB.original.ltp);
        const prevCloseB = parseFloat(rowB.original.previousClose);

        const percentChangeA =
          prevCloseA > 0 ? ((ltpA - prevCloseA) / prevCloseA) * 100 : 0;
        const percentChangeB =
          prevCloseB > 0 ? ((ltpB - prevCloseB) / prevCloseB) * 100 : 0;

        return percentChangeA - percentChangeB;
      },
      enableSorting: true,
      enableHiding: false,
    },
    ...metricColumns(metrics),
  ];
}
