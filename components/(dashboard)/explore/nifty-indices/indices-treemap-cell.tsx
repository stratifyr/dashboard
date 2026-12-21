import { memo } from "react";

import { Box } from "lucide-react";

import {
  formatPercent,
  getColorShade,
  getDynamicFontSize,
  getGroupHeaderHeight,
  getGroupInnerBounds,
  type RechartsTreeNode,
  themeColors,
} from "@/lib/treemap";

import { GroupContent } from "@/components/group-content";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type ThemeColors = typeof themeColors.light;

type IndicesTreemapCellProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  depth?: number;
  name?: string;
  symbol?: string;
  ltpPercent?: number;
  isPortfolioHolding?: boolean;
  change?: number;
  children?: readonly unknown[] | null;
  root?: {
    depth?: number;
    children?: readonly unknown[] | null;
  } | null;
  isDark: boolean;
  colors: ThemeColors;
  maxLTP: number;
  minLTP: number;
};

export const IndicesTreemapCell = memo(function IndicesTreemapCell({
  x: nodeX,
  y: nodeY,
  width: nodeWidth,
  height: nodeHeight,
  depth,
  name,
  symbol,
  ltpPercent,
  isPortfolioHolding,
  change,
  children,
  root,
  isDark,
  colors,
  maxLTP,
  minLTP,
}: IndicesTreemapCellProps) {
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
      />
    );
  }

  const group =
    depth === 2 && root?.depth === depth - 1 && root?.children?.length
      ? (root as unknown as RechartsTreeNode)
      : undefined;
  const bounds = group ? getGroupInnerBounds(group) : undefined;
  const headerBottom = bounds
    ? bounds.top + getGroupHeaderHeight(bounds.height, bounds.width)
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
        stroke={isDark ? "black" : "white"}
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
              className={`leading-tight ${isRow ? "text-left" : "text-center"}`}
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
