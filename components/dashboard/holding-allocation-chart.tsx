"use client";

import React from "react";
import { Label, Pie, PieChart, Sector } from "recharts";
import { PieSectorDataItem } from "recharts/types/polar/Pie";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartStyle,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PortfolioSecurity } from "@/lib/types/portfolio-security";
import { asINR } from "@/lib/utils";

const colorPalette = Array.from({ length: 25 }, (_, i) => `var(--chart-${i + 1})`);

export function HoldingsAllocationChart({ portfolioSecurities }: { portfolioSecurities: PortfolioSecurity[] }) {
  const chartId = "pie-holding-allocation";

  const { holdingData } = React.useMemo(() => {
    const allocationMap: Record<string, number> = {};

    portfolioSecurities.forEach(({ symbol, currentAllocation }) => {
      const allocation = parseFloat(currentAllocation) || 0;
      allocationMap[symbol] = (allocationMap[symbol] || 0) + allocation;
    });

    const data = Object.entries(allocationMap)
      .map(([symbol, allocation], index) => ({
        symbol,
        allocation,
        fill: colorPalette[index % colorPalette.length],
      }))
      .sort((a, b) => b.allocation - a.allocation);

    return { holdingData: data };
  }, [portfolioSecurities]);


  const [selectedHolding, setSelectedHolding] = React.useState(holdingData[0]?.symbol);
  const activeIndex = holdingData.findIndex((item) => item.symbol === selectedHolding);
  const symbolList = holdingData.map((item) => item.symbol);

  return (
    <Card data-chart={chartId} className="flex flex-col p-0 pt-5 gap-2">
      <ChartStyle id={chartId} config={{}} />
      <CardHeader className="flex-row items-start space-y-0 pb-0">
        <CardTitle>Holding Allocation</CardTitle>
        <CardDescription>
          <Select value={selectedHolding} onValueChange={setSelectedHolding}>
            <SelectTrigger className="rounded-lg p-0 border-0 shadow-none justify-center">
              <SelectValue placeholder="Select industry" className="border-0"/>
            </SelectTrigger>
            <SelectContent align="center" className="rounded-xl max-w-[265px] text-ellipsis">
              {symbolList.map((symbol) => (
                <SelectItem key={symbol} value={symbol} className="rounded-lg">
                  <div className="flex items-center gap-2 text-ellipsis">
                  <span
                    className="h-3 w-3 rounded-xs"
                    style={{ backgroundColor: holdingData.find((item) => item.symbol === symbol)?.fill }}
                  />
                    <span>{symbol}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 justify-center pb-0">
        <ChartContainer id={chartId} config={{}} className="mx-auto aspect-square w-full max-w-[300px]">
          <PieChart>
            <ChartTooltip
              content={
                <ChartTooltipContent
                  hideLabel
                  className="w-[180px]"
                  formatter={(value, name, { payload }) => {
                    const marketValue = portfolioSecurities
                      .filter((sec) => sec.symbol === payload.symbol)
                      .reduce((sum, sec) => sum + parseFloat(sec.marketValue || "0"), 0);

                    return (
                      <>
                        <div className="flex flex-row items-center gap-2 text-xs">
                          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: payload.fill }} />
                          {name}
                        </div>
                        <div className="flex flex-row justify-between w-full">
                          <span>₹{asINR(marketValue)} ({Number(value).toFixed(2)}%)</span>
                        </div>
                      </>
                    );
                  }}
                />
              }
              cursor={false}
            />
            <Pie
              data={holdingData}
              dataKey="allocation"
              nameKey="symbol"
              innerRadius={80}
              strokeWidth={5}
              activeIndex={activeIndex}
              activeShape={({ outerRadius = 0, ...props }: PieSectorDataItem) => (
                <g>
                  <Sector {...props} outerRadius={outerRadius} />
                  <Sector {...props} outerRadius={outerRadius + 10} innerRadius={outerRadius + 5} />
                </g>
              )}
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    const { cx, cy } = viewBox;
                    const marketValue = portfolioSecurities
                      .filter((sec) => sec.symbol === selectedHolding)
                      .reduce((sum, sec) => sum + parseFloat(sec.marketValue || "0"), 0);

                    return (
                      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
                        <tspan x={cx} y={cy} className="fill-foreground text-3xl font-bold">
                          {holdingData[activeIndex]?.allocation.toFixed(2)}%
                        </tspan>
                        <tspan x={cx} y={(cy || 0) + 24} className="fill-muted-foreground">
                          ₹{asINR(marketValue)}
                        </tspan>
                      </text>
                    );
                  }
                  return null;
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
