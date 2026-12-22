"use client";

import React from "react";

import { PortfolioHolding } from "@/lib/types/portfolio";
import { groupByIndustry } from "@/lib/utils";

import { AllocationPieChart } from "@/components/(dashboard)/portfolios/allocation/allocation-pie-chart";

type HoldingsAllocationProps = {
  className?: string;
  securities: PortfolioHolding[];
};

export default function HoldingsAllocation({
  className,
  securities,
}: HoldingsAllocationProps) {
  const industryAllocations = groupByIndustry(securities);
  const industryMap = Object.fromEntries(
    industryAllocations.map((i) => [i.name, i.allocation]),
  );

  const pieData = securities
    .map((s) => ({
      name: s.symbol,
      industry: s.industry || "Unknown",
      allocation: Number(s.marketValue * s.forexRate || 0),
    }))
    .sort((a, b) => {
      const industryA = industryMap[a.industry] || 0;
      const industryB = industryMap[b.industry] || 0;
      if (industryA !== industryB) return industryB - industryA;
      return b.allocation - a.allocation;
    });

  const sortedSecurities = [...pieData].sort(
    (a, b) => b.allocation - a.allocation,
  );
  const topN = sortedSecurities.slice(0, 5);
  const remainingCount = sortedSecurities.length - topN.length;
  const bottomN =
    remainingCount > 0
      ? sortedSecurities.slice(-Math.min(5, remainingCount))
      : [];

  const [activeSecurity, setActiveSecurity] = React.useState(
    topN[0]?.name || "",
  );

  return (
    <AllocationPieChart
      id="holdings-allocation"
      className={className}
      data={pieData}
      activeName={activeSecurity}
      setActive={setActiveSecurity}
      topN={topN}
      bottomN={bottomN}
    />
  );
}
