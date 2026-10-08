"use client";

import React, { useState, memo, useMemo } from "react";
import { useTheme } from "next-themes";
import { ResponsiveContainer, Treemap } from "recharts";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PortfolioHolding } from "@/lib/types/portfolio";

interface TreeMapNode {
  name: string;
  image?: string;
  symbol?: string;
  size?: number;
  plPercentage?: string;
  ltpPercent?: string;
  children?: TreeMapNode[];

  [key: string]: unknown;
}

type Industry = {
  name: string;
  marketValue: number;
  allocation: number;
};

type HoldingsTreeMapProps = {
  securities: PortfolioHolding[];
};

export default function HoldingsTreeMap({ securities }: HoldingsTreeMapProps) {
  const { resolvedTheme } = useTheme();

  const [selectedIndustry, setSelectedIndustry] =
    useState<string>("All Sectors");

  const [colorMetric, setColorMetric] = useState<"ltpPercent" | "plPercentage">(
    "plPercentage",
  );

  const { data, industries, maxValues, minValues } = useMemo(() => {
    const industryMap = new Map<string, TreeMapNode>();

    let maxLTP = -Infinity;
    let minLTP = Infinity;
    let maxPL = -Infinity;
    let minPL = Infinity;

    securities.forEach((s) => {
      const ltpPercent = calculateLtpPercent(s.ltp, s.previousClose);
      const plPercent = calculatePlPercent(s.pl || 0, s.invested || 1);

      maxLTP = Math.max(maxLTP, ltpPercent);
      minLTP = Math.min(minLTP, ltpPercent);
      maxPL = Math.max(maxPL, plPercent);
      minPL = Math.min(minPL, plPercent);

      const industry = s.industry || "Unknown Industry";

      if (!industryMap.has(industry)) {
        industryMap.set(industry, {
          name: industry,
          children: [],
        });
      }

      industryMap.get(industry)?.children?.push({
        name: s.name,
        image: s.image,
        symbol: s.symbol,
        size: Number(s.marketValue || 0),
        plPercentage: `${plPercent >= 0 ? "+" : ""}${plPercent.toFixed(2)}%`,
        ltpPercent: `${ltpPercent >= 0 ? "+" : ""}${ltpPercent.toFixed(2)}%`,
      });
    });

    const totalMarketValue = securities.reduce(
      (sum, security) => sum + Number(security.marketValue || 0),
      0,
    );

    const industries: Industry[] = Array.from(industryMap.entries())
      .map(([name, node]) => {
        const marketValue =
          node.children?.reduce(
            (sum, security) => sum + (security.size ?? 0),
            0,
          ) ?? 0;

        return {
          name,
          marketValue,
          allocation:
            totalMarketValue > 0 ? (marketValue / totalMarketValue) * 100 : 0,
        };
      })
      .sort((a, b) => b.marketValue - a.marketValue);

    const allSecurities = Array.from(industryMap.values())
      .flatMap((industry) => industry.children ?? [])
      .sort((a, b) => (b.size ?? 0) - (a.size ?? 0));

    const filteredSecurities =
      selectedIndustry === "All Sectors"
        ? allSecurities
        : [...(industryMap.get(selectedIndustry)?.children ?? [])].sort(
            (a, b) => (b.size ?? 0) - (a.size ?? 0),
          );

    return {
      data: filteredSecurities,
      industries,
      maxValues: {
        ltp: maxLTP,
        pl: maxPL,
      },
      minValues: {
        ltp: minLTP,
        pl: minPL,
      },
    };
  }, [securities, selectedIndustry]);

  const selectedIndustryAllocation = useMemo(() => {
    if (selectedIndustry === "All Sectors") {
      return null;
    }

    return industries.find((industry) => industry.name === selectedIndustry)
      ?.allocation;
  }, [industries, selectedIndustry]);

  const CustomContent = memo((props: any) => {
    CustomContent.displayName = "CustomContent";

    const { x, y, width, height, name, plPercentage, ltpPercent, symbol } =
      props;

    const value =
      colorMetric === "ltpPercent"
        ? parseFloat(ltpPercent)
        : parseFloat(plPercentage);

    const fillColor = getColorShade(
      value,
      colorMetric === "ltpPercent" ? maxValues.ltp : maxValues.pl,
      colorMetric === "ltpPercent" ? minValues.ltp : minValues.pl,
      themeColors,
    );

    const area = width * height;
    const normalizedSize = Math.sqrt(area);

    const padding = 8;

    const maxAvatarSize = Math.max(Math.min(width, height) - padding * 2, 0);

    const avatarSize = Math.min(normalizedSize * 0.4, maxAvatarSize);

    const isRow = width / height > 1.4;

    const plFontSize = normalizedSize * 0.15;

    const remainingWidth = isRow
      ? width - avatarSize - padding * 3
      : width - padding * 2;

    const remainingHeight = isRow
      ? height - padding * 2
      : height - avatarSize - padding * 3;

    const canShowSymbol = isRow
      ? remainingWidth > 30 && height > 20
      : remainingHeight > 20 && width > 30;

    const symbolFontSize = canShowSymbol
      ? Math.min(
          getDynamicFontSize(symbol, remainingWidth, remainingHeight),
          14,
        )
      : 0;

    return (
      <g
        role="img"
        aria-label={`${name}: ${colorMetric === "ltpPercent" ? "LTP change" : "P&L"} ${colorMetric === "ltpPercent" ? ltpPercent : plPercentage}%`}
      >
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill={fillColor}
          stroke={resolvedTheme === "dark" ? "black" : "white"}
          strokeWidth={0.5}
        />

        {symbol && width > 4 && height > 4 && (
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
                cursor: "pointer",
                height: "100%",
                width: "100%",
                overflow: "hidden",
              }}
              title={`${name} • ${
                colorMetric === "ltpPercent" ? ltpPercent : plPercentage
              }`}
            >
              <span className="sr-only">
                {`${symbol ?? name}: ${colorMetric === "ltpPercent" ? "LTP change" : "P&L"} ${colorMetric === "ltpPercent" ? ltpPercent : plPercentage}%`}
              </span>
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
                className={`leading-tight text-neutral-100 ${
                  isRow ? "text-left" : "text-center"
                }`}
                style={{
                  fontSize: symbolFontSize || 12,
                  minWidth: 0,
                }}
              >
                {canShowSymbol && width > 20 && height > 15 && (
                  <span
                    className="font-bold"
                    style={{ fontSize: symbolFontSize }}
                  >
                    {symbol}
                  </span>
                )}

                <div
                  style={{
                    fontSize: plFontSize,
                    whiteSpace: "nowrap",
                  }}
                >
                  {colorMetric === "ltpPercent" ? ltpPercent : plPercentage}
                </div>
              </div>
            </div>
          </foreignObject>
        )}
      </g>
    );
  });

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              className="w-full justify-between sm:w-auto sm:min-w-[300px]"
              variant="outline"
            >
              <span>{selectedIndustry}</span>

              {selectedIndustry !== "All Sectors" &&
                selectedIndustryAllocation !== undefined && (
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {selectedIndustryAllocation?.toFixed(2)} %
                  </span>
                )}
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="start"
            className="min-w-[200px] sm:min-w-[300px]"
          >
            <DropdownMenuItem
              onClick={() => setSelectedIndustry("All Sectors")}
            >
              <span>All Sectors</span>
            </DropdownMenuItem>

            {industries.map((industry) => (
              <DropdownMenuItem
                key={industry.name}
                onClick={() => setSelectedIndustry(industry.name)}
              >
                <div className="flex w-full items-center justify-between gap-4">
                  <span>{industry.name}</span>

                  <span className="text-xs tabular-nums text-muted-foreground">
                    {industry.allocation.toFixed(2)} %
                  </span>
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <ToggleGroup
          type="single"
          variant="outline"
          className="w-full sm:w-auto sm:min-w-[200px]"
          value={colorMetric}
          onValueChange={(v) =>
            v && setColorMetric(v as "ltpPercent" | "plPercentage")
          }
        >
          <ToggleGroupItem value="plPercentage">Total</ToggleGroupItem>

          <ToggleGroupItem value="ltpPercent">Today</ToggleGroupItem>
        </ToggleGroup>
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
  neutral: "#a0a0a0",
  posLight: "#7ddc91",
  posDark: "#1f6f31",
  negLight: "#e28080",
  negDark: "#991B1B",
};

const getColorShade = (
  value: number,
  max: number,
  min: number,
  colors: typeof themeColors,
): string => {
  const { neutral, posLight, posDark, negLight, negDark } = colors;

  const maxAbs = Math.max(Math.abs(max), Math.abs(min));
  const neutralThreshold = 0.04 * maxAbs;

  if (Math.abs(value) <= neutralThreshold) {
    return neutral;
  }

  const parseColor = (c: string) => {
    if (c.startsWith("#")) {
      const bigint = parseInt(c.slice(1), 16);

      return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
    }

    const rgb = c.match(/\d+/g)?.map(Number);

    if (rgb && rgb.length >= 3) {
      return rgb;
    }

    return [0, 0, 0];
  };

  const interpolateColor = (start: string, end: string, t: number): string => {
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
