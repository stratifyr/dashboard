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
import { PortfolioSecurity } from "@/lib/types/portfolio-security";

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

type HoldingsTreeMapProps = {
  securities: PortfolioSecurity[];
};

export default function HoldingsTreeMap({ securities }: HoldingsTreeMapProps) {
  const { theme } = useTheme();
  const colors = theme === "dark" ? themeColors.dark : themeColors.light;
  const [selectedIndustry, setSelectedIndustry] =
    useState<string>("All Sectors");
  const [colorMetric, setColorMetric] = useState<"ltpPercent" | "plPercentage">(
    "plPercentage",
  );

  const { data, allIndustries, maxValues, minValues } = useMemo(() => {
    const industryMap = new Map<string, TreeMapNode>();
    let maxLTP = -Infinity,
      minLTP = Infinity;
    let maxPL = -Infinity,
      minPL = Infinity;

    securities.forEach((s) => {
      const ltpPercent = calculateLtpPercent(s.ltp, s.previousClose);
      const plPercent = calculatePlPercent(s.profitLoss || 0, s.invested || 1);

      maxLTP = Math.max(maxLTP, ltpPercent);
      minLTP = Math.min(minLTP, ltpPercent);
      maxPL = Math.max(maxPL, plPercent);
      minPL = Math.min(minPL, plPercent);

      const industry = s.industry || "Unknown Industry";
      if (!industryMap.has(industry)) {
        industryMap.set(industry, { name: industry, children: [] });
      }
      industryMap.get(industry)?.children?.push({
        name: s.name,
        image: s.image,
        symbol: s.symbol,
        size: Number(s.currentAllocation || 0),
        plPercentage: `${plPercent >= 0 ? "+" : ""}${plPercent.toFixed(2)}%`,
        ltpPercent: `${ltpPercent >= 0 ? "+" : ""}${ltpPercent.toFixed(2)}%`,
      });
    });

    const industryArray = Array.from(industryMap.entries())
      .map(([industry, node]) => ({
        industry,
        node,
        total: node.children?.reduce((sum, c) => sum + (c.size ?? 0), 0) ?? 0,
      }))
      .sort((a, b) => b.total - a.total);

    return {
      data:
        selectedIndustry === "All Sectors"
          ? industryArray.map((entry) => entry.node)
          : industryMap.has(selectedIndustry)
            ? [industryMap.get(selectedIndustry)!]
            : [],
      allIndustries: industryArray.map((e) => e.industry),
      maxValues: { ltp: maxLTP, pl: maxPL },
      minValues: { ltp: minLTP, pl: minPL },
    };
  }, [securities, selectedIndustry]);

  const CustomContent = memo((props: any) => {
    CustomContent.displayName = "CustomContent";

    const {
      x,
      y,
      width,
      height,
      name,
      depth,
      plPercentage,
      ltpPercent,
      symbol,
    } = props;
    const isIndustry = depth === 1;

    if (isIndustry) {
      return (
        <g>
          <text
            x={x + 10}
            y={y + 20}
            fill="currentColor"
            className="text-foreground"
            fontSize="16"
            fontWeight="bold"
          >
            {name}
          </text>
        </g>
      );
    }

    const value =
      colorMetric === "ltpPercent"
        ? parseFloat(ltpPercent)
        : parseFloat(plPercentage);

    const fillColor = getColorShade(
      value,
      colorMetric === "ltpPercent" ? maxValues.ltp : maxValues.pl,
      colorMetric === "ltpPercent" ? minValues.ltp : minValues.pl,
      colors,
    );

    const area = width * height;
    const normalizedSize = Math.sqrt(area);

    const padding = 8;
    const maxAvatarSize = Math.min(width, height) - padding * 2;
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
      <g>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill={fillColor}
          stroke={theme === "dark" ? "black" : "white"}
          strokeWidth={0.5}
        />
        {symbol && (
          <foreignObject
            x={x + 2}
            y={y + 2}
            width={width - 4}
            height={height - 4}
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
              }}
              title={`${name} • ${
                colorMetric === "ltpPercent" ? ltpPercent : plPercentage
              }`}
            >
              <Avatar style={{ width: avatarSize, height: avatarSize }}>
                <AvatarImage src={`/securities/${symbol}.svg`} alt={symbol} />
                <AvatarFallback>{symbol.slice(0, 2)}</AvatarFallback>
              </Avatar>

              <div
                className={`leading-tight text-neutral-100 ${
                  isRow ? "text-left" : "text-center"
                }`}
                style={{ fontSize: symbolFontSize || 12, minWidth: 0 }}
              >
                {canShowSymbol && width > 20 && height > 15 && (
                  <span
                    className="font-bold"
                    style={{ fontSize: symbolFontSize }}
                  >
                    {symbol}
                  </span>
                )}

                <div style={{ fontSize: plFontSize, whiteSpace: "nowrap" }}>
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
    <div className="flex flex-col h-full gap-2">
      <div className="flex justify-between gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              className="min-w-[245px] sm:min-w-[250px] justify-start"
              variant="outline"
            >
              {selectedIndustry}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem
              onClick={() => setSelectedIndustry("All Sectors")}
            >
              All Sectors
            </DropdownMenuItem>
            {allIndustries.map((industry) => (
              <DropdownMenuItem
                key={industry}
                onClick={() => setSelectedIndustry(industry)}
              >
                {industry}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <ToggleGroup
          type="single"
          variant="outline"
          value={colorMetric}
          onValueChange={(v) =>
            v && setColorMetric(v as "ltpPercent" | "plPercentage")
          }
        >
          <ToggleGroupItem value="plPercentage">Total</ToggleGroupItem>
          <ToggleGroupItem value="ltpPercent">Today</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="rounded-md overflow-hidden h-full w-full">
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
  const padding = 4; // space around text
  const maxPossible = Math.min(width, height) * 0.4; // scale factor
  const minFont = 10; // prevent unreadable size
  const maxFont = 28; // prevent oversized text

  // Create temporary canvas context to measure text
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return minFont;

  let fontSize = maxPossible;
  ctx.font = `${fontSize}px sans-serif`;

  // Reduce font until it fits width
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
    negDark: "#5a1a1a",
  },
  dark: {
    neutral: "#a0a0a0",
    posLight: "#7ddc91",
    posDark: "#1f6f31",
    negLight: "#e28080",
    negDark: "#5a1a1a",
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
  const neutralThreshold = 0.05 * maxAbs;

  if (Math.abs(value) <= neutralThreshold) return neutral;

  const parseColor = (c: string) => {
    if (c.startsWith("#")) {
      const bigint = parseInt(c.slice(1), 16);
      return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
    }

    const rgb = c.match(/\d+/g)?.map(Number);
    if (rgb && rgb.length >= 3) return rgb;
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
    const t = (value - neutralThreshold) / (max - neutralThreshold);
    return interpolateColor(posLight, posDark, Math.min(Math.max(t, 0), 1));
  } else {
    const t =
      (Math.abs(value) - neutralThreshold) / (Math.abs(min) - neutralThreshold);
    return interpolateColor(negLight, negDark, Math.min(Math.max(t, 0), 1));
  }
};
