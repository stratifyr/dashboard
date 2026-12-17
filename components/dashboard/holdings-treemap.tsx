"use client";

import React, { memo, useMemo, useState } from "react";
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

  const CustomContent = memo((props: any) => {
    CustomContent.displayName = "CustomContent";

    const { depth, name, symbol, ltpPercent, plPercent, children, root } =
      props;

    if (depth === 0) {
      return null;
    }

    if (children?.length) {
      return (
        <GroupContent
          x={props.x}
          y={props.y}
          width={props.width}
          height={props.height}
          name={name}
          change={Number(props.change) || 0}
          isDark={isDark}
        />
      );
    }

    const group =
      depth === 2 && root?.depth === depth - 1 && root?.children?.length
        ? (root as RechartsTreeNode)
        : undefined;
    const bounds = group ? getGroupInnerBounds(group) : undefined;
    const headerBottom = bounds
      ? bounds.top + getGroupHeaderHeight(bounds.height, bounds.width)
      : -Infinity;

    const x = bounds ? Math.max(props.x, bounds.left) : props.x;
    const y = Math.max(props.y, headerBottom);
    const width = bounds
      ? Math.min(props.x + props.width, bounds.right) - x
      : props.width;
    const height = bounds
      ? Math.min(props.y + props.height, bounds.bottom) - y
      : props.height;

    if (width < 1 || height < 1) {
      return null;
    }

    const value = colorMetric === "today" ? ltpPercent : plPercent;

    const fillColor = getColorShade(
      Number(value) || 0,
      colorMetric === "today" ? maxValues.ltp : maxValues.pl,
      colorMetric === "today" ? minValues.ltp : minValues.pl,
      colors,
    );

    const area = width * height;
    const normalizedSize = Math.sqrt(area);

    const padding = 8;

    const maxAvatarSize = Math.max(Math.min(width, height) - padding * 2, 0);

    const avatarSize = Math.min(normalizedSize * 0.4, maxAvatarSize);

    const isRow = width / height > 1.4;

    const remainingWidth = isRow
      ? width - avatarSize - padding * 3
      : width - padding * 2;

    const remainingHeight = isRow
      ? height - padding * 2
      : height - avatarSize - padding * 3;

    const canShowSymbol = isRow
      ? remainingWidth > 30 && height > 20
      : remainingHeight > 20 && width > 50;

    const symbolFontSize = canShowSymbol
      ? Math.min(
          getDynamicFontSize(symbol || "", remainingWidth, remainingHeight),
          14,
        )
      : 0;

    const percentFontSize = Math.max(Math.min(normalizedSize * 0.15, 16), 10);

    const showImageAndPL = width > 40 && height > 40;
    const showImage = width > 10 && height > 10;

    return (
      <g>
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

        {symbol && showImageAndPL ? (
          <foreignObject
            x={x + 2}
            y={y + 2}
            width={Math.max(width - 4, 0)}
            height={Math.max(height - 4, 0)}
          >
            <div
              style={{
                display: "flex",
                flexDirection: isRow ? "row" : "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
                padding: 2,
                height: "100%",
                color: "#fff",
                overflow: "hidden",
                cursor: "pointer",
              }}
              title={`${name} • ${formatPercent(Number(value) || 0)}`}
            >
              <Avatar
                style={{
                  width: avatarSize,
                  height: avatarSize,
                  flexShrink: 0,
                }}
              >
                <AvatarImage src={`/securities/${symbol}.svg`} alt={symbol} />

                <AvatarFallback>{symbol.slice(0, 2)}</AvatarFallback>
              </Avatar>

              <div
                className={`leading-tight ${
                  isRow ? "text-left" : "text-center"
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
                  {formatPercent(Number(value) || 0)}
                </div>
              </div>
            </div>
          </foreignObject>
        ) : symbol && showImage ? (
          // Image only
          <foreignObject
            x={x + 2}
            y={y + 2}
            width={Math.max(width - 4, 0)}
            height={Math.max(height - 4, 0)}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: "100%",
                cursor: "pointer",
              }}
              title={`${name} • ${formatPercent(Number(value) || 0)}`}
            >
              <Avatar
                style={{
                  width: avatarSize,
                  height: avatarSize,
                }}
              >
                <AvatarImage src={`/securities/${symbol}.svg`} alt={symbol} />

                <AvatarFallback>{symbol.slice(0, 2)}</AvatarFallback>
              </Avatar>
            </div>
          </foreignObject>
        ) : (
          <foreignObject
            x={x}
            y={y}
            width={Math.max(width, 1)}
            height={Math.max(height, 1)}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                cursor: "pointer",
              }}
              title={`${name} • ${formatPercent(Number(value) || 0)}`}
            />
          </foreignObject>
        )}
      </g>
    );
  });

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-col items-stretch gap-2 sm:ml-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-between w-full">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="justify-between gap-2 sm:w-auto">
              <Layers />
              <span>{groupBy === "industry" ? "Industry" : "No group"}</span>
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
        {allocationItems.length > 0 && (
          <AllocationLegend items={allocationItems} />
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="justify-between gap-2 sm:w-auto">
              <Paintbrush />
              <span>{colorMetric === "today" ? "Today" : "Total"}</span>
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
      <div className="h-full w-full overflow-hidden rounded-md">
        <ResponsiveContainer>
          <Treemap
            data={data}
            dataKey="size"
            type="flat"
            isAnimationActive={false}
            content={<CustomContent />}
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
    <div className="flex min-w-0 flex-wrap gap-x-4 gap-y-1 pl-1.5">
      {items.map((item) => (
        <Badge
          key={item.name}
          className="flex min-w-0 items-center gap-1.5 text-xs"
          variant="ghost"
        >
          <span
            className="max-w-[9rem] truncate text-muted-foreground"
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
