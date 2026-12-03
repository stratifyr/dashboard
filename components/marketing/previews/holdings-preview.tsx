"use client";

import { HoldingsTable } from "@/components/dashboard/holdings-table";
import PortfolioCard from "@/components/dashboard/portfolio-card";

import { mockPortfolio, mockUniverse } from "./mock-data";

export function HoldingsPreview() {
  return (
    <div className="relative flex flex-col gap-2 p-3 sm:p-4 [&_td:nth-child(4)]:hidden [&_th:nth-child(4)]:hidden lg:[&_td:nth-child(4)]:table-cell lg:[&_th:nth-child(4)]:table-cell">
      <PortfolioCard portfolio={mockPortfolio} />
      <HoldingsTable
        portfolio={mockPortfolio}
        universe={mockUniverse}
        compact
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-card to-transparent"
      />
    </div>
  );
}
