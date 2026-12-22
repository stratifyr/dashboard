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
  const chartRef = React.useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = React.useState(0);
  const isCompact = chartWidth > 0 && chartWidth < COMPACT_CHART_WIDTH;

  React.useEffect(() => {
    const container = chartRef.current;
    if (!container) return;

    const updateWidth = (width: number) => {
      setChartWidth((previous) => {
        const next = Math.round(width);
        return previous === next ? previous : next;
      });
    };

    updateWidth(container.getBoundingClientRect().width);

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) updateWidth(entry.contentRect.width);
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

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

  const activeLabel = active ? truncateLabel(active.name, isCompact) : "";
  const centerLabelY = isCompact
    ? { amount: -6, name: 8, percent: 21 }
    : { amount: -10, name: 15, percent: 35 };

  return (
    <Card
      className={cn(
        "flex h-full min-h-0 flex-col gap-0 rounded-none border-0 py-4 shadow-none sm:py-6",
        className,
      )}
      data-chart={id}
    >
      <ChartStyle id={id} config={chartConfig} />
      <CardContent className="flex min-h-0 flex-1 flex-col px-3 pb-0 sm:px-6">
        <div ref={chartRef} className="min-h-0 w-full flex-1">
          <ChartContainer
            id={id}
            config={chartConfig}
            className="mx-auto aspect-auto h-full w-full"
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
                onClick={(_, index) => setActive(data[index].name)}
                label={({ payload, ...props }) => {
                  const percent = (payload.allocation / totalAllocation) * 100;

                  // Hide labels for small slices or the active slice
                  if (payload.name === active?.name || percent < 2) {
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
                      className={isCompact ? "text-[10px]" : undefined}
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
                          y={viewBox.cy + centerLabelY.amount}
                          className="fill-foreground text-xs font-bold sm:text-sm md:text-lg lg:text-xl"
                        >
                          ₹{asINR(active.allocation)}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy + centerLabelY.name}
                          className="fill-muted-foreground text-[10px] sm:text-xs md:text-sm"
                        >
                          {activeLabel}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy + centerLabelY.percent}
                          className="fill-foreground text-[10px] sm:text-xs md:text-sm"
                        >
                          {(
                            (active.allocation / totalAllocation) *
                            100
                          ).toFixed(2)}{" "}
                          %
                        </tspan>
                      </text>
                    );
                  }}
                />
              </Pie>
            </PieChart>
          </ChartContainer>
        </div>
      </CardContent>

      {topN.length || bottomN.length ? (
        <CardFooter className="px-3 sm:px-6">
          <div
            className={cn(
              "grid w-full gap-x-2 gap-y-1 text-xs sm:gap-x-4 sm:text-sm xl:gap-x-8",
              bottomN.length > 0 ? "grid-cols-2" : "grid-cols-1",
            )}
          >
            <div className="space-y-1 sm:space-y-1.5">
              {topN.map((item) => {
                const key = normalizeIndustryKey(item.industry || item.name);
                const config = chartConfig[key as keyof typeof chartConfig];

                const color = config?.theme?.[colourTheme] ?? "#6b7280";

                return (
                  <AllocationLegend
                    key={item.name}
                    item={item}
                    total={totalAllocation}
                    onSelect={() => setActive(item.name)}
                    color={color}
                  />
                );
              })}
            </div>

            {bottomN.length > 0 && (
              <div className="space-y-1 sm:space-y-1.5">
                {bottomN.map((item) => {
                  const key = normalizeIndustryKey(item.industry || item.name);
                  const config = chartConfig[key as keyof typeof chartConfig];
                  const color = config?.theme?.[colourTheme] ?? "#6b7280";

                  return (
                    <AllocationLegend
                      key={item.name}
                      item={item}
                      total={totalAllocation}
                      onSelect={() => setActive(item.name)}
                      color={color}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </CardFooter>
      ) : null}
    </Card>
  );
}

const COMPACT_CHART_WIDTH = 480;
const COMPACT_LABEL_MAX_LENGTH = 14;
const DEFAULT_LABEL_MAX_LENGTH = 20;

function truncateLabel(value: string, isCompact: boolean) {
  const maxLength = isCompact
    ? COMPACT_LABEL_MAX_LENGTH
    : DEFAULT_LABEL_MAX_LENGTH;

  return value.length > maxLength ? `${value.slice(0, maxLength - 1)}…` : value;
}
