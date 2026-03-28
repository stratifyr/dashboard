"use client";

import React from "react";

import { AllocationPieChart } from "@/components/dashboard/allocation-pie-chart";

import { groupByIndustry } from "@/lib/utils";
import { PortfolioSecurity } from "@/lib/types/portfolio-security";

type HoldingsIndustryAllocationProps = {
  className?: string;
  securities: PortfolioSecurity[];
};

export default function HoldingsIndustryAllocation({
  className,
  securities,
}: HoldingsIndustryAllocationProps) {
  const industries = groupByIndustry(securities);

  const topN = [...industries]
    .sort((a, b) => b.allocation - a.allocation)
    .slice(0, 5);
  const bottomN = [...industries]
    .sort((a, b) => a.allocation - b.allocation)
    .slice(0, 5);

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
