"use client";

import HoldingsTreeMap, {
  type PortfolioAllocation,
} from "@/components/dashboard/holdings-treemap";
import { usePortfolioSummary } from "@/components/dashboard/portfolio-summary-provider";
import type { Portfolio } from "@/lib/types/portfolio";

export default function PortfolioConsolidatedTreemap({
  portfolios,
  portfolioAllocations,
}: {
  portfolios: Portfolio[];
  portfolioAllocations: PortfolioAllocation[];
}) {
  const { colorMetric, setColorMetric } = usePortfolioSummary();

  const aggregatedSecurities = portfolios.flatMap((p) => p.holdings ?? []);

  return (
    <HoldingsTreeMap
      securities={aggregatedSecurities}
      portfolioAllocations={portfolioAllocations}
      colorMetric={colorMetric}
      onColorMetricChange={setColorMetric}
    />
  );
}
