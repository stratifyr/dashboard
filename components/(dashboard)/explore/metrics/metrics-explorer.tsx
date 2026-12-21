"use client";

import { useMemo, useState } from "react";

import { startOfYear, subMonths, subYears } from "date-fns";

import type { Metric, MetricRange } from "@/lib/types/metric";
import type { MarketData, Security } from "@/lib/types/security";
import { formatDate, parseYYYYMMDD } from "@/lib/utils";

import { MetricCard } from "@/components/(dashboard)/explore/metrics/metric-card";

const RANGE_MONTHS: Record<Exclude<MetricRange, "YTD" | "Max">, number> = {
  "1M": 1,
  "3M": 3,
  "6M": 6,
  "1Y": 12,
};

type MetricsExplorerProps = {
  securities: Security[];
  securitySymbol: string;
  metrics: Metric[];
  historicalData: MarketData[];
};

export function MetricsExplorer({
  securities,
  securitySymbol,
  metrics,
  historicalData,
}: MetricsExplorerProps) {
  const [selectedType, setSelectedType] = useState<Metric["type"]>("SMA");
  const [range, setRange] = useState<MetricRange>("1Y");

  const metricTypes = useMemo(
    () => Array.from(new Set(metrics.map((metric) => metric.type))),
    [metrics],
  );

  const filteredHistoricalData = useMemo(() => {
    if (range === "Max" || !historicalData.length) {
      return historicalData;
    }

    const sorted = [...historicalData].sort((a, b) =>
      a.date.localeCompare(b.date),
    );
    const lastDate = parseYYYYMMDD(sorted[sorted.length - 1].date.slice(0, 10));

    const startDate =
      range === "YTD"
        ? startOfYear(lastDate)
        : range === "1Y"
          ? subYears(lastDate, 1)
          : subMonths(lastDate, RANGE_MONTHS[range]);

    const start = formatDate(startDate);

    return sorted.filter(({ date }) => date.slice(0, 10) >= start);
  }, [historicalData, range]);

  const metric =
    metrics.find((item) => item.type === selectedType) ?? metrics[0];

  const security = securities.find((item) => item.symbol === securitySymbol);

  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 pb-2">
      {metric && (
        <MetricCard
          metric={metric}
          metrics={metrics}
          metricTypes={metricTypes}
          onSelectType={setSelectedType}
          securities={securities}
          securitySymbol={securitySymbol}
          historicalData={filteredHistoricalData}
          range={range}
          onRangeChange={setRange}
          ltp={security ? Number(security.ltp) : Number.NaN}
          currency={security?.currency ?? "INR"}
        />
      )}
    </div>
  );
}
