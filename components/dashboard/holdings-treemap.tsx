"use client";

import React, { useState, memo } from "react";
import { ResponsiveContainer, Treemap } from "recharts";
import { PortfolioSecurity } from "@/lib/types/portfolio-security";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface TreeMapNode {
  name: string;
  image?: string;
  symbol?: string;
  size?: number;
  pl?: number;
  plPercentage?: string;
  ltpPercent?: string;
  children?: TreeMapNode[];
}

const HoldingsTreeMap: React.FC<{ securities: PortfolioSecurity[] }> = ({ securities }) => {
  const [selectedIndustry, setSelectedIndustry] = useState<string>("All");
  const [colorMetric, setColorMetric] = useState<"ltpPercent" | "plPercentage">("ltpPercent");

  const maxLTPPercent = Math.max(...securities.map((s) => {
    const prevClose = Number(s.marketData?.close !== s.ltp ? s.marketData?.close : s.marketData?.open);
    return ((Number(s.ltp) - prevClose) * 100) / prevClose;
  }))
  const minLTPPercent = Math.min(...securities.map((s) => {
    const prevClose = Number(s.marketData?.close !== s.ltp ? s.marketData?.close : s.marketData?.open);
    return ((Number(s.ltp) - prevClose) * 100) / prevClose;
  }))
  const maxPLPercent = Math.max(...securities.map((s) => parseFloat(((parseFloat(s.profitLoss || "0") / Number(s.invested || 1)) * 100).toFixed(2))));
  const minPLPercent = Math.min(...securities.map((s) => parseFloat(((parseFloat(s.profitLoss || "0") / Number(s.invested || 1)) * 100).toFixed(2))));

  const industryMap = new Map<string, TreeMapNode>();
  securities.forEach((s) => {
    console.log(s)
    const prevClose = Number(s.marketData?.close !== s.ltp ? s.marketData?.close : s.marketData?.open);
    const ltpPercent = (((Number(s.ltp) - prevClose) * 100) / prevClose).toFixed(2);
    const plPercentage = ((parseFloat(s.profitLoss || "0") / Number(s.invested || 1)) * 100).toFixed(2);

    const industry = s.industry || "Unknown Industry";

    if (!industryMap.has(industry)) {
      industryMap.set(industry, { name: industry, children: [] });
    }
    industryMap.get(industry)?.children?.push({
      name: s.name,
      image: s.image,
      symbol: s.symbol,
      size: Number(s.currentAllocation || 0),
      plPercentage: Number(plPercentage) > 0 ? `+${plPercentage}%` : `${plPercentage}%`,
      ltpPercent: Number(ltpPercent) > 0 ? `+${ltpPercent}%` : `${ltpPercent}%`,
    });
  });

  const allIndustries = Array.from(industryMap.keys());
  const data =
    selectedIndustry === "All"
      ? Array.from(industryMap.values())
      : industryMap.has(selectedIndustry)
        ? [industryMap.get(selectedIndustry)!]
        : [];

  const CustomContent = memo((props: any) => {
    const { x, y, width, height, name, children, depth, plPercentage, ltpPercent, symbol } = props;
    const isIndustryGroup = depth === 1;

    if (isIndustryGroup) {
      return (
        <g>
          <text x={x + 10} y={y + 20} fill="#000" fontSize="16" fontWeight="bold">
            {name}
          </text>
        </g>
      );
    }

    const value = colorMetric === "ltpPercent" ? parseFloat(ltpPercent) : parseFloat(plPercentage);
    const fillColor = getColorShade(value, colorMetric === "ltpPercent" ? maxLTPPercent : maxPLPercent, colorMetric === "ltpPercent" ? minLTPPercent : minPLPercent);
    const isTiny = width < 40 || height < 40;
    const aspectRatio = width / height;
    const isRow = aspectRatio > 1.3;
    const area = width * height;
    const normalizedSize = Math.sqrt(area);
    const avatarSize = Math.max(12, normalizedSize * 0.4);
    const fontSize = Math.max(8, normalizedSize * 0.15);

    return (
      <g>
        <rect x={x} y={y} width={width} height={height} fill={fillColor} stroke="#fff" />
        {!isTiny && symbol && (
          <foreignObject x={x + 2} y={y + 2} width={width - 4} height={height - 4}>
            <div
              style={{
                display: "flex",
                flexDirection: isRow ? "row" : "column",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: "100%",
                gap: 4,
                padding: 2,
                cursor: "pointer",
              }}
              title={`${name} • ${colorMetric === "ltpPercent" ? ltpPercent : plPercentage}`}
            >
              <Avatar style={{ width: avatarSize, height: avatarSize }}>
                <AvatarImage src={`/securities/${symbol}.svg`} alt={symbol} />
                <AvatarFallback>{symbol.slice(0, 2)}</AvatarFallback>
              </Avatar>
              <div
                style={{
                  textAlign: isRow ? "left" : "center",
                  color: "#fff",
                  lineHeight: 1.1,
                }}
              >
                <strong>{symbol}</strong>
                <div style={{ fontSize: fontSize }}>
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
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">{selectedIndustry}</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setSelectedIndustry("All")}>All Industries</DropdownMenuItem>
            {allIndustries.map((industry) => (
              <DropdownMenuItem key={industry} onClick={() => setSelectedIndustry(industry)}>
                {industry}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <ToggleGroup
          type="single"
          value={colorMetric}
          onValueChange={(value) => setColorMetric(value as "ltpPercent" | "plPercentage")}
        >
          <ToggleGroupItem value="ltpPercent">LTP</ToggleGroupItem>
          <ToggleGroupItem value="plPercentage">PL</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <Treemap
          data={data}
          dataKey="size"
          type="flat"
          isAnimationActive={false}
          content={<CustomContent />}
        />
      </ResponsiveContainer>
    </div>
  );
};

const getColorShade = (value: number, max: number, min: number): string => {
  const maxAbs = Math.max(Math.abs(max), Math.abs(min));
  const neutralThreshold = 0.05 * maxAbs;

  if (Math.abs(value) <= neutralThreshold) return "#cccccc";
  if (value > 0) {
    const t = (value - neutralThreshold) / (max - neutralThreshold);
    return interpolateColor("#d0f0d0", "#006400", Math.min(Math.max(t, 0), 1));
  } else {
    const t = (Math.abs(value) - neutralThreshold) / (Math.abs(min) - neutralThreshold);
    return interpolateColor("#f8d0d0", "#8B0000", Math.min(Math.max(t, 0), 1));
  }
};

const interpolateColor = (start: string, end: string, t: number): string => {
  const hexToRgb = (hex: string) => {
    const parsed = hex.replace("#", "");
    const bigint = parseInt(parsed, 16);
    return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
  };

  const rgbToHex = (r: number, g: number, b: number) =>
    `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;

  const [r1, g1, b1] = hexToRgb(start);
  const [r2, g2, b2] = hexToRgb(end);

  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);

  return rgbToHex(r, g, b);
};

export default HoldingsTreeMap;
