"use client";

import React, { memo, useCallback, useMemo, useState } from "react";
import { useTheme } from "next-themes";
import { ResponsiveContainer, Treemap } from "recharts";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PortfolioHolding } from "@/lib/types/portfolio";
import { cn } from "@/lib/utils";
import {
  GroupContent,
  formatPercent,
  getColorShade,
  getDynamicFontSize,
  getGroupHeaderHeight,
  getGroupInnerBounds,
  selectedDropdownItemClass,
  themeColors,
  type RechartsTreeNode,
} from "@/components/dashboard/treemap-shared";

import { ChevronDown, Layers, Paintbrush } from "lucide-react";

interface TreeMapNode {
  name: string;
  image?: string;
  symbol?: string;
  size: number;
  industry?: string;
  plPercent?: number;
  ltpPercent?: number;
  change?: number;
  children?: TreeMapNode[];

  [key: string]: unknown;
}

export type ColorMetric = "today" | "total";

type GroupBy = "none" | "industry";

const UNKNOWN_INDUSTRY = "Unknown Industry";

type HoldingsTreeMapProps = {
  securities: PortfolioHolding[];
  portfolioAllocations?: PortfolioAllocation[];
  colorMetric?: ColorMetric;
  onColorMetricChange?: (metric: ColorMetric) => void;
};

type AllocationItem = {
  name: string;
  allocation: number;
  change?: number;
};

export type PortfolioAllocation = {
  name: string;
  allocation: number;
  totalPlPercent: number;
  todayPlPercent: number;
};

type ValueRange = {
  ltp: number;
  pl: number;
};

type ThemeColors = typeof themeColors.light;

type TreemapCellNode = RechartsTreeNode & {
  depth?: number;
  name?: string;
  symbol?: string;
  ltpPercent?: number | string;
  plPercent?: number | string;
  change?: number | string;
  children?: unknown[];
  root?: TreemapCellNode | null;
};

type TreemapCellContentProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  depth?: number;
  name?: string;
  symbol?: string;
  ltpPercent?: number | string;
  plPercent?: number | string;
  change?: number | string;
  children?: unknown[];
  root?: TreemapCellNode | null;
  isDark: boolean;
  colors: ThemeColors;
  colorMetric: ColorMetric;
  maxValues: ValueRange;
  minValues: ValueRange;
  compact: boolean;
};

const TreemapCellContent = memo(function TreemapCellContent({
  x: nodeX,
  y: nodeY,
  width: nodeWidth,
  height: nodeHeight,
  depth,
  name,
  symbol,
  ltpPercent,
  plPercent,
  change,
  children,
  root,
  isDark,
  colors,
  colorMetric,
  maxValues,
  minValues,
  compact,
}: TreemapCellContentProps) {
  if (depth === 0) {
    return null;
  }

  if (children?.length) {
    return (
      <GroupContent
        x={nodeX}
        y={nodeY}
        width={nodeWidth}
        height={nodeHeight}
        name={name ?? ""}
        change={Number(change) || 0}
        isDark={isDark}
        compact={compact}
      />
    );
  }

  const group =
    depth === 2 && root?.depth === depth - 1 && root?.children?.length
      ? (root as RechartsTreeNode)
      : undefined;
  const bounds = group ? getGroupInnerBounds(group) : undefined;
  const headerBottom = bounds
    ? bounds.top + getGroupHeaderHeight(bounds.height, bounds.width, compact)
    : -Infinity;

  const x = bounds ? Math.max(nodeX, bounds.left) : nodeX;
  const y = Math.max(nodeY, headerBottom);
  const width = bounds
    ? Math.min(nodeX + nodeWidth, bounds.right) - x
    : nodeWidth;
  const height = bounds
    ? Math.min(nodeY + nodeHeight, bounds.bottom) - y
    : nodeHeight;

  if (width < 1 || height < 1) {
    return null;
  }

  const value = Number(colorMetric === "today" ? ltpPercent : plPercent) || 0;

  const fillColor = getColorShade(
    value,
    colorMetric === "today" ? maxValues.ltp : maxValues.pl,
    colorMetric === "today" ? minValues.ltp : minValues.pl,
    colors,
  );

  const label = `${name ?? ""} • ${formatPercent(value)}`;

  const area = width * height;
  const normalizedSize = Math.sqrt(area);
  const minDimension = Math.min(width, height);

  const padding = compact ? 3 : 8;
  const inset = compact ? 1 : 2;
  const innerPadding = compact ? 1 : 2;
  const gap = compact ? 2 : 4;

  const isRow = width / height > 1.4;

  const hasAvatar = Boolean(symbol) && minDimension > (compact ? 29 : 10);
  const maxAvatarSize = Math.max(minDimension - padding * 2, 0);
  const avatarSize = hasAvatar
    ? Math.min(normalizedSize * (compact ? 0.36 : 0.4), maxAvatarSize)
    : 0;

  const contentWidth = Math.max(width - (inset + innerPadding) * 2, 0);
  const contentHeight = Math.max(height - (inset + innerPadding) * 2, 0);

  const layoutRow = hasAvatar && isRow;

  const remainingWidth = layoutRow
    ? Math.max(contentWidth - avatarSize - gap, 0)
    : contentWidth;
  const remainingHeight =
    hasAvatar && !layoutRow
      ? Math.max(contentHeight - avatarSize - gap, 0)
      : contentHeight;

  const showText = compact
    ? remainingWidth >= 18 && remainingHeight >= 10
    : width > 40 && height > 40;

  const canShowSymbol =
    showText &&
    Boolean(symbol) &&
    (compact
      ? layoutRow
        ? remainingWidth >= 22 && remainingHeight >= 9
        : remainingWidth >= 24 && remainingHeight >= 10
      : layoutRow
        ? remainingWidth > 30 && height > 20
        : remainingHeight > 20 && width > 50);

  const symbolFontSize = canShowSymbol
    ? Math.min(
        getDynamicFontSize(
          symbol || "",
          remainingWidth,
          remainingHeight,
          compact ? 8 : 10,
          compact ? 12 : 14,
        ),
        compact ? 12 : 14,
      )
    : 0;

  const percentFontSize = compact
    ? Math.max(Math.min(normalizedSize * 0.18, 12), 8)
    : Math.max(Math.min(normalizedSize * 0.15, 16), 10);

  const showContent = showText || hasAvatar;

  return (
    <g>
      <title>{label}</title>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={fillColor}
        stroke={isDark ? "black" : "white"}
        strokeWidth={0.5}
        rx={2}
      />

      {showContent && (
        <foreignObject
          x={x + inset}
          y={y + inset}
          width={Math.max(width - inset * 2, 0)}
          height={Math.max(height - inset * 2, 0)}
        >
          <div
            style={{
              display: "flex",
              flexDirection: layoutRow ? "row" : "column",
              alignItems: "center",
              justifyContent: "center",
              gap,
              boxSizing: "border-box",
              padding: innerPadding,
              width: "100%",
              height: "100%",
              color: "#fff",
              overflow: "hidden",
              cursor: "pointer",
            }}
            title={label}
          >
            {hasAvatar && (
              <Avatar
                style={{
                  width: avatarSize,
                  height: avatarSize,
                  flexShrink: 0,
                }}
              >
                <AvatarImage src={`/securities/${symbol}.svg`} alt={symbol} />
                <AvatarFallback>{symbol?.slice(0, 2)}</AvatarFallback>
              </Avatar>
            )}

            {showText && (
              <div
                className={`leading-tight ${
                  layoutRow ? "text-left" : "text-center"
                }`}
                style={{
                  minWidth: 0,
                  overflow: "hidden",
                }}
              >
                {canShowSymbol && (
                  <div
                    className="font-bold"
                    style={{
                      fontSize: symbolFontSize,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {symbol}
                  </div>
                )}

                <div
                  style={{
                    fontSize: percentFontSize,
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatPercent(value)}
                </div>
              </div>
            )}
          </div>
        </foreignObject>
      )}
    </g>
  );
});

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

  const { data, industryGroups, maxValues, minValues } = useMemo(() => {
    let maxLTP = -Infinity;
    let minLTP = Infinity;
    let maxPL = -Infinity;
    let minPL = Infinity;

    const leaves: TreeMapNode[] = securities.map((s) => {
      const ltpPercent = calculateLtpPercent(s.ltp, s.previousClose);
      const plPercent = calculatePlPercent(s.pl || 0, s.invested || 1);

      maxLTP = Math.max(maxLTP, ltpPercent);
      minLTP = Math.min(minLTP, ltpPercent);
      maxPL = Math.max(maxPL, plPercent);
      minPL = Math.min(minPL, plPercent);

      return {
        name: s.name,
        image: s.image,
        symbol: s.symbol,
        industry: s.industry || UNKNOWN_INDUSTRY,
        size: Number(s.marketValue * s.forexRate || 0),
        plPercent,
        ltpPercent,
      };
    });

    const industryGroups = groupHoldingsByIndustry(leaves, colorMetric);

    return {
      data:
        groupBy === "industry"
          ? industryGroups
          : [...leaves].sort((a, b) => b.size - a.size),
      industryGroups,
      maxValues: {
        ltp: maxLTP === -Infinity ? 0 : maxLTP,
        pl: maxPL === -Infinity ? 0 : maxPL,
      },
      minValues: {
        ltp: minLTP === Infinity ? 0 : minLTP,
        pl: minPL === Infinity ? 0 : minPL,
      },
    };
  }, [securities, groupBy, colorMetric]);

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
      <TreemapCellContent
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
            <AllocationLegend items={allocationItems} />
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

const calculateLtpPercent = (
  ltp: string | number,
  prevClose: string | number,
) => {
  const prev = Number(prevClose);

  return prev > 0 ? ((Number(ltp) - prev) * 100) / prev : 0;
};

const calculatePlPercent = (pl: string | number, invested: string | number) => {
  const inv = Number(invested) || 1;

  return (Number(pl) / inv) * 100;
};

const formatAllocation = (value: number) => `${Number(value.toFixed(2))}%`;

function AllocationLegend({ items }: { items: AllocationItem[] }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 pl-1.5">
      {items.map((item) => (
        <Badge
          key={item.name}
          className="flex min-w-0 max-w-full items-center gap-1.5 px-2 text-xs"
          variant="ghost"
        >
          <span
            className="max-w-[8rem] truncate text-muted-foreground"
            title={item.name}
          >
            {item.name}
          </span>

          <span className="font-medium tabular-nums">
            {formatAllocation(item.allocation)}
          </span>

          {item.change !== undefined && (
            <span
              className={cn(
                "tabular-nums",
                item.change > 0
                  ? "text-profit"
                  : item.change < 0
                    ? "text-loss"
                    : "text-muted-foreground",
              )}
            >
              ({formatPercent(item.change)})
            </span>
          )}
        </Badge>
      ))}
    </div>
  );
}

const groupHoldingsByIndustry = (
  leaves: TreeMapNode[],
  colorMetric: ColorMetric,
): TreeMapNode[] => {
  const groups = new Map<string, TreeMapNode[]>();

  for (const leaf of leaves) {
    const industry = leaf.industry?.trim() || UNKNOWN_INDUSTRY;
    const siblings = groups.get(industry);

    if (siblings) {
      siblings.push(leaf);
    } else {
      groups.set(industry, [leaf]);
    }
  }

  return Array.from(groups.entries())
    .map(([industry, children]) => {
      const sortedChildren = [...children].sort((a, b) => b.size - a.size);
      const size = sortedChildren.reduce((sum, child) => sum + child.size, 0);

      // Value-weighted so an industry's change reflects where the money is.
      const change =
        size > 0
          ? sortedChildren.reduce(
              (sum, child) =>
                sum +
                (colorMetric === "today"
                  ? (child.ltpPercent ?? 0)
                  : (child.plPercent ?? 0)) *
                  child.size,
              0,
            ) / size
          : 0;

      return {
        name: industry,
        industry,
        size,
        change,
        children: sortedChildren,
      };
    })
    .sort((a, b) => b.size - a.size);
};
