"use client";

import type { Metric, MetricRange } from "@/lib/types/metric";
import type { MarketData, Security } from "@/lib/types/security";

import { MetricCardHeader } from "@/components/(dashboard)/explore/metrics/metric-card-header";
import { MetricHistoryChart } from "@/components/(dashboard)/explore/metrics/metric-history-chart";
import { Card, CardContent } from "@/components/ui/card";

type MetricCardProps = {
  metric: Metric;
  metrics: Metric[];
  metricTypes: Metric["type"][];
  onSelectType: (type: Metric["type"]) => void;
  securities: Security[];
  securitySymbol: string;
  historicalData: MarketData[];
  range: MetricRange;
  onRangeChange: (range: MetricRange) => void;
  ltp: number;
  currency: "INR" | "USD";
};

export function MetricCard({
  metric,
  metrics,
  metricTypes,
  onSelectType,
  securities,
  securitySymbol,
  historicalData,
  range,
  onRangeChange,
  ltp,
  currency,
}: MetricCardProps) {
  return (
    <Card className="min-h-0 flex-1 gap-3 rounded-lg pb-4">
      <MetricCardHeader
        metric={metric}
        metricTypes={metricTypes}
        onSelectType={onSelectType}
        securities={securities}
        securitySymbol={securitySymbol}
        historicalData={historicalData}
        range={range}
        onRangeChange={onRangeChange}
        ltp={ltp}
        currency={currency}
      />

      <CardContent className="flex min-h-0 flex-1 flex-col px-2">
        <MetricHistoryChart
          data={historicalData}
          metrics={metrics}
          type={metric.type}
        />
      </CardContent>
    </Card>
  );
}
