"use client";

import { useCallback, useMemo, useState } from "react";

import { ChevronDown, Layers, Paintbrush } from "lucide-react";
import { useTheme } from "next-themes";
import { ResponsiveContainer, Treemap } from "recharts";

import { selectedDropdownItemClass, themeColors } from "@/lib/treemap";
import type { PortfolioHolding } from "@/lib/types/portfolio";

import { HoldingsTreemapCell } from "@/components/(dashboard)/portfolios/treemap/holdings-treemap-cell";
import {
  buildHoldingsTreemapData,
  type ColorMetric,
  type GroupBy,
  type PortfolioAllocation,
} from "@/components/(dashboard)/portfolios/treemap/holdings-treemap-data";
import {
  type AllocationItem,
  TreemapAllocationLegend,
} from "@/components/(dashboard)/portfolios/treemap/treemap-allocation-legend";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type { ColorMetric, PortfolioAllocation };

type HoldingsTreeMapProps = {
  securities: PortfolioHolding[];
  portfolioAllocations?: PortfolioAllocation[];
  colorMetric?: ColorMetric;
  onColorMetricChange?: (metric: ColorMetric) => void;
};

export default function HoldingsTreeMap({
  securities,
  portfolioAllocations,
  colorMetric: controlledColorMetric,
  onColorMetricChange,
}: HoldingsTreeMapProps) {
  const { resolvedTheme } = useTheme();

  const isDark = resolvedTheme === "dark";

  const colors = isDark ? themeColors.dark : themeColors.light;

  const [groupBy, setGroupBy] = useState<GroupBy>(
    (securities?.length ?? 0) >= 15 ? "industry" : "none",
  );

  const [internalColorMetric, setInternalColorMetric] =
    useState<ColorMetric>("total");

  const colorMetric = controlledColorMetric ?? internalColorMetric;
  const setColorMetric = onColorMetricChange ?? setInternalColorMetric;

  const [chartWidth, setChartWidth] = useState(0);
  const isCompact = chartWidth > 0 && chartWidth < 480;

  const handleChartResize = useCallback((width: number) => {
    setChartWidth((previous) => (previous === width ? previous : width));
  }, []);

  const { data, industryGroups, maxValues, minValues } = useMemo(
    () => buildHoldingsTreemapData(securities, groupBy, colorMetric),
    [securities, groupBy, colorMetric],
  );

  const allocationItems = useMemo<AllocationItem[]>(() => {
    if (portfolioAllocations?.length) {
      return portfolioAllocations.map((allocation) => ({
        name: allocation.name,
        allocation: allocation.allocation,
        change:
          colorMetric === "today"
            ? allocation.todayPlPercent
            : allocation.totalPlPercent,
      }));
    }

    const topIndustries = industryGroups.slice(0, 3);

    const totalSize = industryGroups.reduce((sum, node) => sum + node.size, 0);

    if (totalSize <= 0) {
      return [];
    }

    return topIndustries.map((node) => ({
      name: node.name,
      allocation: (node.size / totalSize) * 100,
      change: node.change ?? 0,
    }));
  }, [portfolioAllocations, colorMetric, industryGroups]);

  const renderContent = useCallback(
    (props: any) => (
      <HoldingsTreemapCell
        {...props}
        isDark={isDark}
        colors={colors}
        colorMetric={colorMetric}
        maxValues={maxValues}
        minValues={minValues}
        compact={isCompact}
      />
    ),
    [isDark, colors, colorMetric, maxValues, minValues, isCompact],
  );

  return (
    <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col gap-2">
      <div className="flex w-full min-w-0 items-center gap-2">
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 lg:flex-none pt-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-10 justify-between gap-2 px-3 sm:h-6"
              >
                <Layers />
                <span className="min-w-0 truncate">
                  {groupBy === "industry" ? "Industry" : "No group"}
                </span>
                <ChevronDown className="ml-auto opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuRadioGroup
                value={groupBy}
                onValueChange={(value) => setGroupBy(value as GroupBy)}
              >
                <DropdownMenuRadioItem
                  value="industry"
                  className={selectedDropdownItemClass}
                >
                  Industry
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  value="none"
                  className={selectedDropdownItemClass}
                >
                  No group
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-10 justify-between gap-2 px-3 sm:h-6"
              >
                <Paintbrush />
                <span className="min-w-0 truncate">
                  {colorMetric === "today" ? "Today" : "Total"}
                </span>
                <ChevronDown className="ml-auto opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-0"
            >
              <DropdownMenuRadioGroup
                value={colorMetric}
                onValueChange={(value) => setColorMetric(value as ColorMetric)}
              >
                <DropdownMenuRadioItem
                  value="total"
                  className={selectedDropdownItemClass}
                >
                  Total
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  value="today"
                  className={selectedDropdownItemClass}
                >
                  Today
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {allocationItems.length > 0 && (
          <div className="hidden min-w-0 flex-1 justify-end lg:flex">
            <TreemapAllocationLegend items={allocationItems} />
          </div>
        )}
      </div>
      <div className="min-h-[300px] w-full flex-1 overflow-hidden rounded-md sm:min-h-[360px] lg:min-h-[280px]">
        <ResponsiveContainer onResize={handleChartResize}>
          <Treemap
            data={data}
            dataKey="size"
            type="flat"
            isAnimationActive={false}
            content={renderContent}
          />
        </ResponsiveContainer>
      </div>
    </div>
  );
}
