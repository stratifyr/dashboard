"use client";

import { useState } from "react";

import HoldingsTreeMap, {
  type ColorMetric,
  type PortfolioAllocation,
} from "@/components/dashboard/holdings-treemap";
import PortfoliosConsolidatedCard from "@/components/dashboard/portfolio-consolidated-card";
import type { Portfolio } from "@/lib/types/portfolio";

export default function PortfolioConsolidatedTreemap({
  portfolios,
  portfolioAllocations,
}: {
  portfolios: Portfolio[];
  portfolioAllocations: PortfolioAllocation[];
}) {
  const [colorMetric, setColorMetric] = useState<ColorMetric>("total");

  const aggregatedSecurities = portfolios.flatMap((p) => p.holdings ?? []);

  return (
    <>
      <PortfoliosConsolidatedCard
        portfolios={portfolios}
        colorMetric={colorMetric}
      />
      <HoldingsTreeMap
        securities={aggregatedSecurities}
        portfolioAllocations={portfolioAllocations}
        colorMetric={colorMetric}
        onColorMetricChange={setColorMetric}
      />
    </>
  );
}
