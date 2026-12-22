import { IconChevronDown } from "@tabler/icons-react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Box,
  CircleX,
  Droplet,
  Gauge,
  TrendingUp,
  TrendingUpDown,
  XIcon,
} from "lucide-react";

import type { Security } from "@/lib/types/security";
import type { Strategy, StrategyMetric } from "@/lib/types/strategy";
import type { Universe } from "@/lib/types/universe";
import type { UniverseSecurity } from "@/lib/types/universe-security";
import { formatCurrency, formatVolume } from "@/lib/utils";

import { RankBadge } from "@/components/(dashboard)/portfolios/rank-badge";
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

type GetUniverseColumnsOptions = {
  universe: Universe;
  strategy: Strategy;
  securities: Security[];
  onRemoveSecurity: (security: UniverseSecurity) => void;
};

export function getUniverseColumns({
  universe,
  strategy,
  securities,
  onRemoveSecurity,
}: GetUniverseColumnsOptions): ColumnDef<UniverseSecurity>[] {
  const metricColumns = (
    metrics: StrategyMetric[],
  ): ColumnDef<UniverseSecurity>[] =>
    metrics.map((metric) => ({
      accessorKey: metric.name,
      meta: { className: "text-center" },
      header: () => {
        const [name, subscript] = metric.name.split("_");

        return (
          <div className="mx-auto flex w-full max-w-[150px] items-center justify-center gap-2">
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
          return (
            <Label className="mx-auto flex w-full max-w-[150px] justify-center text-muted-foreground">
              -
            </Label>
          );
        }

        const metricData = row.original.metrics.find(
          (m) => m.metricId === metric.metricId,
        );

        if (!metricData) {
          return (
            <Label className="mx-auto flex w-full max-w-[150px] justify-center text-muted-foreground">
              -
            </Label>
          );
        }

        const { value, zNormalizedValue } = metricData;
        const { type, weight } = metric;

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
          const volume = securities.find(
            (s) => s.id === row.original.securityId,
          )?.marketData?.volume;
          colorClass =
            volume != null && Number(volume) > numValue
              ? "text-profit"
              : "text-loss";
        } else {
          formattedValue = formatCurrency(numValue, row.original.currency);
        }

        const formattedWeight = (weight / 100).toFixed(2);
        const formattedZNormalizedValue = zNormalizedValue.toFixed(2);

        return (
          <div className="mx-auto flex w-full max-w-[150px] flex-col items-center gap-2">
            <Label className={colorClass}>{formattedValue}</Label>
            <Badge variant="ghost" className={colorClass}>
              {formattedWeight} x {formattedZNormalizedValue}
            </Badge>
          </div>
        );
      },
      sortingFn: (rowA, rowB) => {
        const metricA =
          rowA.original.metrics &&
          rowA.original.metrics.find((m) => m.metricId === metric.metricId);
        const metricB =
          rowB.original.metrics &&
          rowB.original.metrics.find((m) => m.metricId === metric.metricId);

        return (
          Number(metricA?.zNormalizedValue) - Number(metricB?.zNormalizedValue)
        );
      },
      enableHiding: true,
      enableSorting: true,
    }));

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
                        row.original.zRank <= strategy.noOfHoldings
                          ? "bg-profit/10 text-profit"
                          : row.original.zRank <=
                              Math.floor(universe.universeSecurities.length / 5)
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
      header: () => <span className="pl-0 sm:pl-14">Name</span>,
      cell: ({ row }) => {
        const portfolioSecurity = universe.universeSecurities.find(
          (s) => s.securityId === row.original.securityId && s.quantity != null,
        );

        if (portfolioSecurity) {
          row.toggleSelected(true);
        }

        return (
          <div className="flex min-w-0 flex-row items-center">
            <Avatar className="hidden sm:block sm:ml-3 sm:mr-1">
              <AvatarImage
                src={`/securities/${row.original.symbol}.svg`}
                alt={row.original.image}
              />
              <AvatarFallback className="rounded-lg">
                {row.original.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col gap-2 sm:pl-2">
              <div className="flex flex-row flex-wrap gap-1 items-center">
                {/* Row with zRank and Symbol */}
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
                    aria-label={`Remove ${row.original.symbol} from universe`}
                    onClick={() => onRemoveSecurity(row.original)}
                    className="w-5 h-5 text-muted-foreground"
                  >
                    <CircleX />
                  </Button>
                )}

                {portfolioSecurity && (
                  <div className="flex flex-row gap-1 items-center text-left">
                    <Badge
                      variant="ghost"
                      className="text-left"
                      title={`Holding: ${portfolioSecurity.quantity} x ${formatCurrency(
                        Number(portfolioSecurity.averagePrice),
                        portfolioSecurity.currency,
                      )}`}
                    >
                      <Box />
                      <span className="hidden sm:inline">
                        {portfolioSecurity.quantity}
                      </span>
                      <XIcon className="hidden sm:block" />
                      <span className="hidden sm:inline">
                        {formatCurrency(
                          Number(portfolioSecurity.averagePrice),
                          portfolioSecurity.currency,
                        )}
                      </span>
                    </Badge>
                  </div>
                )}
              </div>
              <Label className="text-muted-foreground max-w-[180px] truncate block sm:max-w-[250px]">
                {row.original.name}
              </Label>
            </div>
          </div>
        );
      },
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
          <div className="mx-auto flex w-full max-w-[200px] justify-center">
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
        <div className="mx-auto flex w-full max-w-[200px] justify-left">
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
      accessorKey: "LTP",
      meta: { className: "text-center" },
      header: () => (
        <div className="mx-auto flex w-full max-w-[150px] justify-center">
          LTP
        </div>
      ),
      cell: ({ row }) => {
        const ltp = row.original.ltp;
        const prevClose = row.original.previousClose;

        const formattedPrice = formatCurrency(ltp, row.original.currency);
        const percentChange = ((ltp - prevClose) / prevClose) * 100;

        const formattedChange =
          prevClose > 0
            ? `${percentChange >= 0 ? "+" : ""}${percentChange.toFixed(2)}%`
            : "N/A";

        return (
          <div className="mx-auto flex w-full max-w-[150px] flex-col items-center gap-2">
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
      enableHiding: true,
    },
    ...metricColumns(strategy.strategyMetrics),
  ];
}
