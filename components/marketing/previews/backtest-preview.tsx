"use client";

import { BackTestAreaChart } from "@/components/dashboard/backtest-area-chart";
import PortfolioCard from "@/components/dashboard/portfolio-card";

import { mockBackTest, mockPortfolio } from "./mock-data";

export function BacktestPreview() {
  return (
    <div className="flex flex-col gap-2 p-3 sm:p-4">
      <PortfolioCard portfolio={mockPortfolio} />
      <BackTestAreaChart backtest={mockBackTest} compact />
    </div>
  );
}
