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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { Index } from "@/lib/types";
import { Box, ChevronDown, MoveDown, MoveUp } from "lucide-react";
import { Portfolio } from "@/lib/types/portfolio";
import { asINR, asPL, getPctChange } from "@/lib/utils";

interface TreeMapNode {
  name: string;
  image?: string;
  symbol?: string;
  size: number;
  ltpPercent: number;
  isPortfolioHolding: boolean;
  [key: string]: unknown;
}

type SizeMetric = "turnover" | "marketCap";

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

  const portfolioHoldingSymbols = useMemo(() => {
    if (!portfolios?.length) {
      return new Set<string>();
    }

    return new Set(
      portfolios.flatMap((portfolio) =>
        portfolio.portfolioSecurities.map((security) => security.symbol),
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

    const data: TreeMapNode[] = selectedIndex.constituents
      .map((s) => {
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
          size: sizeMetric === "turnover" ? turnover : marketCap,
          ltpPercent,
          isPortfolioHolding: portfolioHoldingSymbols.has(s.symbol),
        };
      })
      .sort((a, b) => b.size - a.size);

    return {
      data,
      maxLTP: maxLTP === -Infinity ? 0 : maxLTP,
      minLTP: minLTP === Infinity ? 0 : minLTP,
    };
  }, [portfolioHoldingSymbols, selectedIndex, sizeMetric]);

  const CustomContent = memo((props: any) => {
    CustomContent.displayName = "CustomContent";

    const {
      x,
      y,
      width,
      height,
      name,
      symbol,
      ltpPercent,
      isPortfolioHolding,
    } = props;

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
          // Image + P/L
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
          // Nothing visible, but still hoverable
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
    <div className="flex flex-col h-full w-full flex-col gap-4 pb-2">
      <div className="grid grid-cols-3 items-center">
        <div className="justify-self-start">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                className="min-w-[245px] justify-start text-2xl font-bold sm:min-w-[300px]"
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
                      <span className="text-l pr-5 py-0.5">{index.name}</span>

                      <div className="flex flex-row items-center justify-between w-[80px] font-bold">
                        {change > 0 ? (
                          <MoveUp
                            size={15}
                            strokeWidth={2.5}
                            className="text-profit"
                          />
                        ) : change < 0 ? (
                          <MoveDown
                            size={15}
                            strokeWidth={2.5}
                            className="text-loss"
                          />
                        ) : null}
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

        <div className="pl-15 flex items-baseline justify-self-center gap-2">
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
                    <MoveUp size={15} strokeWidth={5} />
                  ) : change < 0 ? (
                    <MoveDown size={15} strokeWidth={4} />
                  ) : null}
                  <span>{asPL(change)}</span>
                </div>
              </div>
            );
          })()}
        </div>

        <div className="justify-self-end">
          <ToggleGroup
            type="single"
            variant="outline"
            className="min-w-[200px]"
            value={sizeMetric}
            onValueChange={(value) => {
              if (value) {
                setSizeMetric(value as SizeMetric);
              }
            }}
          >
            <ToggleGroupItem value="marketCap">Market Cap</ToggleGroupItem>
            <ToggleGroupItem value="turnover">Turnover</ToggleGroupItem>
          </ToggleGroup>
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

const formatPercent = (value: number) => {
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
};

const getDynamicFontSize = (text: string, width: number, height: number) => {
  const padding = 4;
  const maxPossible = Math.min(width, height) * 0.4;
  const minFont = 10;
  const maxFont = 28;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return minFont;
  }

  let fontSize = maxPossible;

  ctx.font = `${fontSize}px sans-serif`;

  while (
    ctx.measureText(text).width > width - padding * 2 &&
    fontSize > minFont
  ) {
    fontSize -= 1;
    ctx.font = `${fontSize}px sans-serif`;
  }

  return Math.min(Math.max(fontSize, minFont), maxFont);
};

const themeColors = {
  light: {
    neutral: "#a0a0a0",
    posLight: "#7ddc91",
    posDark: "#1f6f31",
    negLight: "#e28080",
    negDark: "#991B1B",
  },
  dark: {
    neutral: "#a0a0a0",
    posLight: "#7ddc91",
    posDark: "#1f6f31",
    negLight: "#e28080",
    negDark: "#991B1B",
  },
};

const getColorShade = (
  value: number,
  max: number,
  min: number,
  colors: typeof themeColors.light,
): string => {
  const { neutral, posLight, posDark, negLight, negDark } = colors;

  const maxAbs = Math.max(Math.abs(max), Math.abs(min));

  if (maxAbs === 0) {
    return neutral;
  }

  const neutralThreshold = 0.04 * maxAbs;

  if (Math.abs(value) <= neutralThreshold) {
    return neutral;
  }

  const parseColor = (color: string) => {
    const bigint = parseInt(color.slice(1), 16);

    return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
  };

  const interpolateColor = (start: string, end: string, t: number) => {
    const [r1, g1, b1] = parseColor(start);
    const [r2, g2, b2] = parseColor(end);

    return `rgb(${Math.round(r1 + (r2 - r1) * t)},${Math.round(
      g1 + (g2 - g1) * t,
    )},${Math.round(b1 + (b2 - b1) * t)})`;
  };

  if (value > 0) {
    const t = (value - neutralThreshold) / (maxAbs - neutralThreshold);

    return interpolateColor(posLight, posDark, Math.min(Math.max(t, 0), 1));
  }

  const t = (Math.abs(value) - neutralThreshold) / (maxAbs - neutralThreshold);

  return interpolateColor(negLight, negDark, Math.min(Math.max(t, 0), 1));
};
