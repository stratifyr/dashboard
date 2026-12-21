"use client";

import HoldingsTreeMap, {
  type PortfolioAllocation,
} from "@/components/(dashboard)/portfolios/treemap/holdings-treemap";
import { usePortfolioSummary } from "@/components/(dashboard)/portfolios/portfolio-summary-provider";
import type { Portfolio } from "@/lib/types/portfolio";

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
