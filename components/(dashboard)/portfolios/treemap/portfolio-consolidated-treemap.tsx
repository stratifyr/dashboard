"use client";

import type { Portfolio } from "@/lib/types/portfolio";

import { usePortfolioSummary } from "@/components/(dashboard)/portfolios/portfolio-summary-provider";
import HoldingsTreeMap, {
  type PortfolioAllocation,
} from "@/components/(dashboard)/portfolios/treemap/holdings-treemap";

type PortfolioConsolidatedTreemapProps = {
  portfolios: Portfolio[];
  portfolioAllocations: PortfolioAllocation[];
};

export default function PortfolioConsolidatedTreemap({
  portfolios,
  portfolioAllocations,
}: PortfolioConsolidatedTreemapProps) {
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
