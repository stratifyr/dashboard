"use client";

import type { Portfolio } from "@/lib/types/portfolio";

import { usePortfolioSummary } from "@/components/(dashboard)/portfolios/portfolio-summary-provider";
import HoldingsTreeMap from "@/components/(dashboard)/portfolios/treemap/holdings-treemap";

type PortfolioTreemapProps = {
  portfolio: Portfolio;
};

export default function PortfolioTreemap({ portfolio }: PortfolioTreemapProps) {
  const { colorMetric, setColorMetric } = usePortfolioSummary();

  return (
    <HoldingsTreeMap
      securities={portfolio.holdings ?? []}
      colorMetric={colorMetric}
      onColorMetricChange={setColorMetric}
    />
  );
}
