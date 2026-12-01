"use client";

import React, { memo, useMemo, useState } from "react";
import { useTheme } from "next-themes";
import { ResponsiveContainer, Treemap } from "recharts";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Index } from "@/lib/types";
import {
  Box,
  ProportionsIcon,
  ChevronDown,
  Layers,
  MoveDown,
  MoveUp,
} from "lucide-react";
import { Portfolio } from "@/lib/types/portfolio";
import { asINR, asPL, getPctChange } from "@/lib/utils";

import {
  GroupContent,
  themeColors,
  formatPercent,
  getColorShade,
  getDynamicFontSize,
  getGroupHeaderHeight,
  getGroupInnerBounds,
  selectedDropdownItemClass,
  type RechartsTreeNode,
} from "@/components/dashboard/treemap-shared";

interface TreeMapNode {
  name: string;
  image?: string;
  symbol?: string;
  size: number;
  ltpPercent?: number;
  isPortfolioHolding?: boolean;
  industry?: string;
  change?: number;
  children?: TreeMapNode[];
  [key: string]: unknown;
}

type SizeMetric = "turnover" | "marketCap";

type GroupBy = "none" | "industry";

const UNKNOWN_INDUSTRY = "Other";

type IndicesTreeMapProps = {
  indices: Index[];
  portfolios: Portfolio[] | null;
};

export default function IndicesTreeMap({
  indices,
  portfolios,
}: IndicesTreeMapProps) {
  const { theme } = useTheme();

  const colors = theme === "dark" ? themeColors.dark : themeColors.light;

  const [selectedIndex, setSelectedIndex] = useState<Index | undefined>(
    indices[0],
  );

  const [sizeMetric, setSizeMetric] = useState<SizeMetric>("marketCap");

  const [groupBy, setGroupBy] = useState<GroupBy>("industry");

  const portfolioHoldingSymbols = useMemo(() => {
    if (!portfolios?.length) {
      return new Set<string>();
    }

    return new Set(
      portfolios.flatMap((portfolio) =>
        portfolio.holdings?.map((security) => security.symbol),
      ),
    );
  }, [portfolios]);

  const { data, maxLTP, minLTP } = useMemo(() => {
    if (!selectedIndex) {
      return {
        data: [],
        maxLTP: 0,
        minLTP: 0,
      };
    }

    let maxLTP = -Infinity;
    let minLTP = Infinity;

    const leaves: TreeMapNode[] = selectedIndex.constituents.map((s) => {
      const ltp = Number(s.ltp) || 0;
      const volume = Number(s.volume) || 0;
      const freeFloatShares = Number(s.freeFloatShares) || 0;
      const previousClose = Number(s.previousClose) || 0;

      const turnover = ltp * volume;
      const marketCap = ltp * freeFloatShares;

      const ltpPercent =
        previousClose > 0 ? ((ltp - previousClose) / previousClose) * 100 : 0;

      maxLTP = Math.max(maxLTP, ltpPercent);
      minLTP = Math.min(minLTP, ltpPercent);

      return {
        name: s.name,
        image: s.image,
        symbol: s.symbol,
        industry: s.industry,
        size: sizeMetric === "turnover" ? turnover : marketCap,
        ltpPercent,
        isPortfolioHolding: portfolioHoldingSymbols.has(s.symbol),
      };
    });

    const data =
      groupBy === "industry"
        ? groupConstituentsByIndustry(leaves)
        : leaves.sort((a, b) => b.size - a.size);

    return {
      data,
      maxLTP: maxLTP === -Infinity ? 0 : maxLTP,
      minLTP: minLTP === Infinity ? 0 : minLTP,
    };
  }, [groupBy, portfolioHoldingSymbols, selectedIndex, sizeMetric]);

  const CustomContent = memo((props: any) => {
    CustomContent.displayName = "CustomContent";

    const {
      depth,
      name,
      symbol,
      ltpPercent,
      isPortfolioHolding,
      change,
      children,
      root,
    } = props;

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
          change={Number(change) || 0}
          isDark={theme === "dark"}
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

    const value = Number(ltpPercent) || 0;

    const fillColor = getColorShade(value, maxLTP, minLTP, colors);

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
          stroke={theme === "dark" ? "black" : "white"}
          strokeWidth={0.5}
          rx={2}
        />

        {isPortfolioHolding &&
          (() => {
            const tileSize = Math.min(width, height);
            const iconSize = Math.min(Math.max(tileSize * 0.2, 1), 20);

            return (
              <foreignObject
                x={x + width - iconSize - 4}
                y={y + 4}
                width={iconSize}
                height={iconSize}
                pointerEvents="none"
              >
                <Box
                  className="text-white/80"
                  size={iconSize}
                  strokeWidth={2}
                />
              </foreignObject>
            );
          })()}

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
              title={`${name} • ${formatPercent(value)}`}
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
                  {formatPercent(value)}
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
              title={`${name} • ${formatPercent(value)}`}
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
              title={`${name} • ${formatPercent(value)}`}
            />
          </foreignObject>
        )}
      </g>
    );
  });

  if (!indices.length) {
    return null;
  }

  return (
    <div className="flex flex-col h-full w-full gap-4 pb-2">
      <div className="flex flex-col gap-3 sm:grid sm:grid-cols-3 sm:items-center">
        <div className="justify-self-start">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                className="w-full justify-center text-xl font-bold sm:w-auto sm:min-w-[300px] sm:justify-start sm:text-2xl"
                variant="ghost"
              >
                {selectedIndex?.name ?? "Select Index"}
                <ChevronDown />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="start">
              {indices.map((index) => {
                const change = getPctChange(index.value, index.previousClose);

                return (
                  <DropdownMenuItem
                    key={index.id}
                    onClick={() => setSelectedIndex(index)}
                  >
                    <div className="flex w-full flex-row items-center justify-between">
                      <span className="text-l pr-5 py-0.5 text-muted-foreground">
                        {index.name
                          .toLowerCase()
                          .replace(/_/g, " ")
                          .replace(/\b\w/g, (char) => char.toUpperCase())}
                      </span>

                      <div className="flex flex-row items-center justify-between">
                        <span
                          className={
                            change > 0
                              ? "text-profit"
                              : change < 0
                                ? "text-loss"
                                : ""
                          }
                        >
                          {asPL(change)}
                        </span>
                      </div>
                    </div>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-baseline justify-center sm:justify-self-center gap-2 sm:pl-15">
          <div className="text-2xl font-bold">
            {asINR(selectedIndex?.value || 0)}
          </div>

          {(() => {
            const change = getPctChange(
              selectedIndex?.value || 0,
              selectedIndex?.previousClose || 0,
            );

            return (
              <div
                className={`text-lg font-bold ${
                  change > 0 ? "text-profit" : change < 0 ? "text-loss" : ""
                }`}
              >
                <div className="flex flex-row items-center">
                  {change > 0 ? (
                    <MoveUp size={15} strokeWidth={4} />
                  ) : change < 0 ? (
                    <MoveDown size={15} strokeWidth={4} />
                  ) : null}
                  <span>({asPL(change)})</span>
                </div>
              </div>
            );
          })()}
        </div>

        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:justify-self-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="justify-between gap-2 sm:w-auto"
              >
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

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="justify-between gap-2 sm:w-auto"
              >
                <ProportionsIcon />
                <span>
                  {sizeMetric === "marketCap" ? "Market Cap" : "Turnover"}
                </span>
                <ChevronDown className="ml-auto opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-0"
            >
              <DropdownMenuRadioGroup
                value={sizeMetric}
                onValueChange={(value) => setSizeMetric(value as SizeMetric)}
              >
                <DropdownMenuRadioItem
                  value="marketCap"
                  className={selectedDropdownItemClass}
                >
                  Market Cap
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  value="turnover"
                  className={selectedDropdownItemClass}
                >
                  Turnover
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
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

const groupConstituentsByIndustry = (leaves: TreeMapNode[]): TreeMapNode[] => {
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

      const change =
        size > 0
          ? sortedChildren.reduce(
              (sum, child) => sum + (child.ltpPercent ?? 0) * child.size,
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
