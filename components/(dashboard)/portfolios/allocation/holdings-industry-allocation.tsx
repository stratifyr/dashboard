"use client";

import React from "react";

import { PortfolioHolding } from "@/lib/types/portfolio";
import { groupByIndustry } from "@/lib/utils";

import { AllocationPieChart } from "@/components/(dashboard)/portfolios/allocation/allocation-pie-chart";

type HoldingsIndustryAllocationProps = {
  className?: string;
  securities: PortfolioHolding[];
};

export default function HoldingsIndustryAllocation({
  className,
  securities,
}: HoldingsIndustryAllocationProps) {
  const industries = groupByIndustry(securities);

  const sortedIndustries = [...industries].sort(
    (a, b) => b.allocation - a.allocation,
  );
  const topN = sortedIndustries.slice(0, 5);
  const bottomN = sortedIndustries.slice(-5);

  const [activeIndustry, setActiveIndustry] = React.useState(
    industries[0]?.name || "",
  );

  return (
    <AllocationPieChart
      id="holdings-industry-allocation"
      className={className}
      data={industries}
      activeName={activeIndustry}
      setActive={setActiveIndustry}
      topN={topN}
      bottomN={bottomN}
    />
  );
}
