"use client";

import { ColumnDef } from "@tanstack/react-table";
import {
  Box,
  CircleX,
  Droplet,
  Gauge,
  TrendingUp,
  TrendingUpDown,
  XIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Metric } from "@/lib/types/metric";
import { Strategy } from "@/lib/types/strategy";
import { Universe } from "@/lib/types/universe";
import { UniverseSecurity } from "@/lib/types/universe-security";
import { formatINR, formatVolume } from "@/lib/utils";
import { RankBadge } from "@/components/dashboard/rank-badge";
import {
  industryColumn,
  ltpColumn,
  rankColumn,
  SymbolCell,
} from "@/components/dashboard/table-columns";

export function universeMetricColumns(
  metrics: Metric[],
  showDetails: boolean,
): ColumnDef<UniverseSecurity>[] {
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
      if (!row.original.metrics) {
        return <Label className="text-muted-foreground">-</Label>;
      }

      const metricData = row.original.metrics.find(
        (m) => m.name === metric.name,
      );

      if (!metricData) {
        return <Label className="text-muted-foreground">-</Label>;
      }

      const { type, value, zNormalizedValue, weight } = metricData;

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
        const volumeMetric = row.original.metrics?.find(
          (m) => m.type === "VOLUME",
        );
        colorClass =
          volumeMetric && Number(volumeMetric.value) > numValue
            ? "text-profit"
            : "text-loss";
      } else {
        formattedValue = formatINR(numValue, { maximumFractionDigits: 2 });
      }

      const formattedWeight = (weight / 100).toFixed(2);
      const formattedZNormalizedValue = zNormalizedValue.toFixed(2);

      return (
        <div className="flex flex-col gap-2 pl-4">
          <Label className={colorClass}>{formattedValue}</Label>
          {showDetails && (
            <Badge variant="ghost" className={colorClass}>
              {formattedWeight} x {formattedZNormalizedValue}
            </Badge>
          )}
        </div>
      );
    },
    sortingFn: (rowA, rowB) => {
      const metricA =
        rowA.original.metrics &&
        rowA.original.metrics.find((m) => m.name === metric.name);
      const metricB =
        rowB.original.metrics &&
        rowB.original.metrics.find((m) => m.name === metric.name);

      return (
        Number(metricA?.zNormalizedValue) - Number(metricB?.zNormalizedValue)
      );
    },
    enableHiding: true,
    enableSorting: true,
  }));
}

export function getUniverseColumns({
  universe,
  strategy,
  showDetails,
  onDeleteSecurity,
}: {
  universe: Universe;
  strategy: Strategy;
  showDetails: boolean;
  onDeleteSecurity: (security: UniverseSecurity) => void;
}): ColumnDef<UniverseSecurity>[] {
  return [
    rankColumn<UniverseSecurity>({
      noOfHoldings: strategy.noOfHoldings,
      universeSize: universe.universeSecurities.length,
    }),
    {
      accessorKey: "symbol",
      header: () => <span className="pl-15">Name</span>,
      cell: ({ row }) => {
        const portfolioSecurity = universe.universeSecurities.find(
          (s) => s.securityId === row.original.securityId && s.quantity != null,
        );

        if (portfolioSecurity) {
          row.toggleSelected(true);
        }

        return (
          <SymbolCell
            symbol={row.original.symbol}
            name={row.original.name}
            showDetails={showDetails}
            avatarClassName="hidden sm:block sm:ml-3 sm:mr-1"
            nameClassName="text-muted-foreground max-w-[250px] truncate block"
          >
            <div className="flex flex-row gap-2 items-center text-left">
              <RankBadge
                rank={row.original.zRank}
                noOfHoldings={strategy?.noOfHoldings}
                universeLength={universe.universeSecurities.length}
              />
              <Label>{row.original.symbol}</Label>
            </div>
            {!portfolioSecurity && (
              <Button
                variant="ghost"
                onClick={() => onDeleteSecurity(row.original)}
                className="w-5 h-5 text-muted-foreground"
              >
                <CircleX />
              </Button>
            )}
            {portfolioSecurity && (
              <div className="flex flex-row gap-1 items-center text-left">
                <Badge variant="ghost" className="text-left">
                  <Box />
                  {portfolioSecurity.quantity}
                  <XIcon />
                  {formatINR(Number(portfolioSecurity.averagePrice))}
                </Badge>
              </div>
            )}
          </SymbolCell>
        );
      },
      enableHiding: false,
      enableSorting: true,
    },
    industryColumn<UniverseSecurity>(),
    ltpColumn<UniverseSecurity>({ showDetails, plainHeader: true }),
    ...universeMetricColumns(strategy.strategyMetrics, showDetails),
  ];
}
