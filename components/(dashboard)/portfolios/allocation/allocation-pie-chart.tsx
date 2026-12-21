import React from "react";

import { useTheme } from "next-themes";
import {
  Cell,
  Label,
  Pie,
  PieChart,
  PieSectorShapeProps,
  Sector,
} from "recharts";

import { useIsMobile } from "@/lib/hooks/use-mobile";
import { asINR, cn, normalizeIndustryKey } from "@/lib/utils";

import { AllocationLegend } from "@/components/(dashboard)/portfolios/allocation/allocation-legend";
import { Industry as chartConfig } from "@/components/(dashboard)/portfolios/allocation/industry";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { ChartContainer, ChartStyle } from "@/components/ui/chart";

type AllocationPieChartItem = {
  name: string;
  allocation: number;
  industry?: string;
};

type AllocationPieChartProps = {
  id: string;
  className?: string;
  data: AllocationPieChartItem[];
  activeName?: string;
  setActive: (name: string) => void;
  topN?: AllocationPieChartItem[];
  bottomN?: AllocationPieChartItem[];
};

export function AllocationPieChart({
  id,
  className,
  data,
  activeName,
  setActive,
  topN = [],
  bottomN = [],
}: AllocationPieChartProps) {
  const { resolvedTheme } = useTheme();
  const colourTheme = resolvedTheme === "dark" ? "dark" : "light";
  const isMobile = useIsMobile();

  const activeIndex = React.useMemo(
    () => data.findIndex((item) => item.name === activeName),
    [data, activeName],
  );

  const renderPieShape = React.useCallback(
    ({ index, outerRadius = 0, ...props }: PieSectorShapeProps) => {
      if (index === activeIndex) {
        return (
          <g>
            <Sector {...props} outerRadius={outerRadius} />
            <Sector
              {...props}
              outerRadius={outerRadius + 10}
              innerRadius={outerRadius + 5}
            />
          </g>
        );
      }
      return <Sector {...props} outerRadius={outerRadius} />;
    },
    [activeIndex],
  );

  const totalAllocation = data.reduce((sum, i) => sum + i.allocation, 0);
  const active = data[activeIndex];

  if (!data.length) return null;

  return (
    <Card
      className={cn(
        "flex flex-col gap-0 h-full border-0 shadow-none rounded-none",
        className,
      )}
      data-chart={id}
    >
      <ChartStyle id={id} config={chartConfig} />
      <CardContent className="flex flex-1 justify-center pb-0">
        <ChartContainer
          id={id}
          config={chartConfig}
          className="mx-auto aspect-square w-full max-h-[60vh]"
        >
          <PieChart>
            <Pie
              isAnimationActive={false}
              data={data}
              dataKey="allocation"
              nameKey="name"
              innerRadius="40%"
              strokeWidth={5}
              labelLine={false}
              shape={renderPieShape}
              onMouseEnter={(_, index) => setActive(data[index].name)}
              label={({ payload, ...props }) => {
                const percent = (payload.allocation / totalAllocation) * 100;

                // Hide labels for small slices OR active slice
                if (isMobile || payload.name === active?.name || percent < 2) {
                  return null;
                }

                return (
                  <text
                    cx={props.cx}
                    cy={props.cy}
                    x={props.x}
                    y={props.y}
                    textAnchor={props.textAnchor}
                    dominantBaseline={props.dominantBaseline}
                    fill="var(--foreground)"
                  >
                    {percent.toFixed(2)} %
                  </text>
                );
              }}
            >
              {data.map((entry) => {
                const key = entry.industry
                  ? normalizeIndustryKey(entry.industry)
                  : normalizeIndustryKey(entry.name);

                const config = chartConfig[key as keyof typeof chartConfig];
                const fill = config?.theme?.[colourTheme] ?? "#6b7280";
                const stroke = resolvedTheme === "dark" ? "black" : "white";

                return (
                  <Cell
                    key={entry.name}
                    stroke={stroke}
                    strokeWidth={1}
                    fill={fill}
                  />
                );
              })}
              <Label
                content={({ viewBox }) => {
                  if (
                    !viewBox ||
                    !("cx" in viewBox) ||
                    !("cy" in viewBox) ||
                    !viewBox.cx ||
                    !viewBox.cy ||
                    !active
                  ) {
                    return null;
                  }

                  return (
                    <text
                      x={viewBox.cx}
                      y={viewBox.cy}
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy - 10}
                        className="fill-foreground text-xl font-bold"
                      >
                        ₹{asINR(active.allocation)}
                      </tspan>
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy + 15}
                        className="fill-muted-foreground text-sm"
                      >
                        {active.name}
                      </tspan>
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy + 35}
                        className="fill-foreground text-sm"
                      >
                        {((active.allocation / totalAllocation) * 100).toFixed(
                          2,
                        )}{" "}
                        %
                      </tspan>
                    </text>
                  );
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>

      {topN.length || bottomN.length ? (
        <CardFooter>
          <div className="grid grid-cols-2 gap-1 md:gap-8 w-full text-xs md:text-sm">
            <div className="space-y-2">
              {topN.map((item) => {
                const key = normalizeIndustryKey(item.industry || item.name);
                const config = chartConfig[key as keyof typeof chartConfig];

                const color = config?.theme?.[colourTheme] ?? "#6b7280";

                return (
                  <AllocationLegend
                    key={item.name}
                    item={item}
                    total={totalAllocation}
                    onHover={() => setActive(item.name)}
                    color={color}
                  />
                );
              })}
            </div>

            <div className="space-y-2">
              {bottomN.map((item) => {
                const key = normalizeIndustryKey(item.industry || item.name);
                const config = chartConfig[key as keyof typeof chartConfig];
                const color = config?.theme?.[colourTheme] ?? "#6b7280";

                return (
                  <AllocationLegend
                    key={item.name}
                    item={item}
                    total={totalAllocation}
                    onHover={() => setActive(item.name)}
                    color={color}
                  />
                );
              })}
            </div>
          </div>
        </CardFooter>
      ) : null}
    </Card>
  );
}
