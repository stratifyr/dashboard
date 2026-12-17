"use client";

import { useState } from "react";

import HoldingsTreeMap, {
  type ColorMetric,
} from "@/components/dashboard/holdings-treemap";
import PortfolioCard from "@/components/dashboard/portfolio-card";
import type { Portfolio } from "@/lib/types/portfolio";

export default function PortfolioTreemap({
  portfolio,
}: {
  portfolio: Portfolio;
}) {
  const [colorMetric, setColorMetric] = useState<ColorMetric>("total");

  return (
    <>
      <PortfolioCard portfolio={portfolio} colorMetric={colorMetric} />
      <HoldingsTreeMap
        securities={portfolio.holdings ?? []}
        colorMetric={colorMetric}
        onColorMetricChange={setColorMetric}
      />
    </>
  );
}
