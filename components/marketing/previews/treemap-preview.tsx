"use client";

import HoldingsTreeMap from "@/components/dashboard/holdings-treemap";
import PortfolioCard from "@/components/dashboard/portfolio-card";

import { mockHoldings, mockPortfolio } from "./mock-data";

export function TreemapPreview() {
  return (
    <div className="flex flex-col gap-2 p-3 sm:p-4">
      <PortfolioCard portfolio={mockPortfolio} />
      <div className="h-[340px] sm:h-[390px]">
        <HoldingsTreeMap securities={mockHoldings} />
      </div>
    </div>
  );
}
