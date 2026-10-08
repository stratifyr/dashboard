"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Droplet, Gauge, TrendingUp, TrendingUpDown } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Metric } from "@/lib/types/metric";
import { Security } from "@/lib/types/security";
import { formatINR, formatVolume } from "@/lib/utils";
import {
  industryColumn,
  ltpColumn,
  SymbolCell,
} from "@/components/dashboard/table-columns";

export function metricColumns(
  metrics: Metric[],
  showDetails: boolean,
): ColumnDef<Security>[] {
  return metrics.map((metric) => ({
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
        (m) => m.name === metric.name,
      );

      if (!metricData) {
        return <Label className="text-muted-foreground">-</Label>;
      }

      const { type, value, normalizedValue } = metricData;

      const numValue = Number(value);

      let colorClass = "text-foreground";
      let formattedValue: string;

      if (type === "SMA" || type === "EMA") {
        colorClass =
          Number(row.original.ltp) > numValue ? "text-profit" : "text-loss";
        formattedValue = formatINR(numValue, { maximumFractionDigits: 2 });
      } else if (type === "ROC") {
        formattedValue = `${numValue > 0 ? "+" : ""}${numValue.toFixed(2)}%`;
        colorClass = numValue > 0 ? "text-profit" : "text-loss";
      } else if (type === "RSI") {
        formattedValue = `${numValue.toFixed(2)}`;
        colorClass = "text-profit";
        if (numValue > 70 || numValue < 30) {
          colorClass = "text-loss";
        }
      } else if (type === "VMA") {
        formattedValue = formatVolume(numValue);
        colorClass =
          Number(row.original.marketData.volume) > numValue
            ? "text-profit"
            : "text-loss";
      } else {
        formattedValue = formatINR(numValue, { maximumFractionDigits: 2 });
      }

      return (
        <div className="flex flex-col gap-2 pl-4">
          <Label className={colorClass}>{formattedValue}</Label>
          {showDetails && (
            <Badge variant="ghost" className={colorClass}>
              {normalizedValue.toFixed(2)}
            </Badge>
          )}
        </div>
      );
    },
    sortingFn: (rowA, rowB) => {
      const metricA =
        rowA.original.marketData &&
        rowA.original.marketData.metrics.find((m) => m.name === metric.name);
      const metricB =
        rowB.original.marketData &&
        rowB.original.marketData.metrics.find((m) => m.name === metric.name);

      return (
        Number(metricA?.normalizedValue) - Number(metricB?.normalizedValue)
      );
    },
    enableHiding: true,
    enableSorting: true,
  }));
}

export function getSecuritiesColumns({
  metrics,
  showDetails,
}: {
  metrics: Metric[];
  showDetails: boolean;
}): ColumnDef<Security>[] {
  return [
    {
      accessorKey: "symbol",
      header: () => <span className="pl-15">Name</span>,
      cell: ({ row }) => (
        <SymbolCell
          symbol={row.original.symbol}
          name={row.original.name}
          showDetails={showDetails}
          nameClassName="text-muted-foreground max-w-[250px] truncate block"
        >
          <div className="flex flex-row gap-2 items-center text-left">
            <Label>{row.original.symbol}</Label>
          </div>
        </SymbolCell>
      ),
      enableHiding: false,
      enableSorting: true,
    },
    industryColumn<Security>(),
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

                {showDetails && (
                  <Badge variant="ghost" className="pl-2 text-muted-foreground">
                    Turnover:{" "}
                    {turnover > 0 ? (
                      <Label>₹{formattedTurnover}</Label>
                    ) : (
                      <Label>N/A</Label>
                    )}
                  </Badge>
                )}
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
    ltpColumn<Security>({
      showDetails,
      plainHeader: true,
      responsive: false,
    }),
    ...metricColumns(metrics, showDetails),
  ];
}
