import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";
import { getHoldingsTodayPL } from "@/lib/utils";
import PortfolioConsolidatedTreemap from "@/components/dashboard/portfolio-consolidated-treemap";
import type { PortfolioAllocation } from "@/components/dashboard/holdings-treemap";
import DashboardLoadingSkeleton from "@/components/dashboard/dashboard-loading-skeleton";
import type { Portfolio } from "@/lib/types/portfolio";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolios",
  description: "Consolidated holdings treemap across your portfolios",
};

export default function Page() {
  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <TreemapContent />
    </Suspense>
  );
}

async function TreemapContent() {
  const portfolios = await getPortfolios();

  if (!portfolios || portfolios.length === 0) {
    redirect("/explore/nifty-indices");
  }

  if (portfolios.length === 1) {
    redirect(`/portfolios/${portfolios[0].id}/treemap`);
  }

  const portfolioAllocations = getPortfolioAllocations(portfolios);

  return (
    <div className="h-full px-4 flex flex-col gap-0 pb-4 md:pb-2">
      <PortfolioConsolidatedTreemap
        portfolios={portfolios}
        portfolioAllocations={portfolioAllocations}
      />
    </div>
  );
}

function getPortfolioAllocations(
  portfolios: Portfolio[],
): PortfolioAllocation[] {
  const portfolioValues = portfolios.map((portfolio) => {
    const value = (portfolio.holdings ?? []).reduce(
      (sum, holding) =>
        sum + Number(holding.marketValue * holding.forexRate || 0),
      0,
    );
    const { todayPl, previousValue } = getHoldingsTodayPL(portfolio.holdings);

    const invested = Number(portfolio.invested) || 0;
    const pl = Number(portfolio.pl) || 0;

    return {
      name: portfolio.name,
      value: value || Number(portfolio.marketValue) || 0,
      totalPlPercent: invested > 0 ? (pl / invested) * 100 : 0,
      todayPlPercent: previousValue > 0 ? (todayPl / previousValue) * 100 : 0,
    };
  });

  const totalValue = portfolioValues.reduce(
    (sum, portfolio) => sum + portfolio.value,
    0,
  );

  return portfolioValues.map((portfolio) => ({
    name: portfolio.name,
    allocation: totalValue > 0 ? (portfolio.value / totalValue) * 100 : 0,
    totalPlPercent: portfolio.totalPlPercent,
    todayPlPercent: portfolio.todayPlPercent,
  }));
}
