"use client";

import HoldingsAllocation from "@/components/dashboard/holdings-allocation";
import HoldingsIndustryAllocation from "@/components/dashboard/holdings-industry-allocation";
import PortfolioCard from "@/components/dashboard/portfolio-card";
import { cn } from "@/lib/utils";

import { mockHoldings, mockPortfolio } from "./mock-data";

const chartCompaction =
  "h-[420px] [&_[data-slot=chart]]:aspect-auto [&_[data-slot=chart]]:h-[220px]";

export function AllocationPreview() {
  return (
    <div className="flex flex-col gap-2 p-3 sm:p-4">
      <PortfolioCard portfolio={mockPortfolio} />
      <div className="grid gap-2 md:grid-cols-2">
        <HoldingsIndustryAllocation
          className={cn("hidden md:flex", chartCompaction)}
          securities={mockHoldings}
        />
        <HoldingsAllocation
          className={chartCompaction}
          securities={mockHoldings}
        />
      </div>
    </div>
  );
}
