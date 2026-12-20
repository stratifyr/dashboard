"use client";

import HoldingsTreeMap from "@/components/dashboard/holdings-treemap";
import { usePortfolioSummary } from "@/components/dashboard/portfolio-summary-provider";
import type { Portfolio } from "@/lib/types/portfolio";

export default function PortfolioTreemap({
  portfolio,
}: {
  portfolio: Portfolio;
}) {
  const { colorMetric, setColorMetric } = usePortfolioSummary();

  return (
    <HoldingsTreeMap
      securities={portfolio.holdings ?? []}
      colorMetric={colorMetric}
      onColorMetricChange={setColorMetric}
    />
  );
}
