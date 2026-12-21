import { memo } from "react";

import {
  formatPercent,
  getColorShade,
  getDynamicFontSize,
  getGroupHeaderHeight,
  getGroupInnerBounds,
  type RechartsTreeNode,
  themeColors,
} from "@/lib/treemap";

import type {
  ColorMetric,
  ValueRange,
} from "@/components/(dashboard)/portfolios/treemap/holdings-treemap-data";
import { GroupContent } from "@/components/group-content";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export type ThemeColors = typeof themeColors.light;

export type TreemapCellNode = RechartsTreeNode & {
  depth?: number;
  name?: string;
  symbol?: string;
  ltpPercent?: number | string;
  plPercent?: number | string;
  change?: number | string;
  children?: unknown[];
  root?: TreemapCellNode | null;
};

type HoldingsTreemapCellProps = {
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

export const HoldingsTreemapCell = memo(function HoldingsTreemapCell({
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
}: HoldingsTreemapCellProps) {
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
