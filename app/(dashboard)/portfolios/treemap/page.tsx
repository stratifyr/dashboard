import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";
import HoldingsTreeMap, {
  PortfolioAllocation,
} from "@/components/dashboard/holdings-treemap";
import PortfoliosConsolidatedCard from "@/components/dashboard/portfolio-consolidated-card";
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

  const aggregatedSecurities = portfolios.flatMap((p) => p.holdings ?? []);

  const portfolioAllocations = getPortfolioAllocations(portfolios);

  return (
    <div className="h-full px-4 flex flex-col gap-0 pb-4 md:pb-2">
      <PortfoliosConsolidatedCard portfolios={portfolios} />
      <HoldingsTreeMap
        securities={aggregatedSecurities}
        portfolioAllocations={portfolioAllocations}
      />
    </div>
  );
}

function getPortfolioAllocations(
  portfolios: Portfolio[],
): PortfolioAllocation[] {
  const portfolioValues = portfolios.map((portfolio) => {
    const totals = (portfolio.holdings ?? []).reduce(
      (acc, holding) => {
        const forexRate = Number(holding.forexRate) || 1;
        const quantity = Number(holding.quantity) || 0;
        const ltp = Number(holding.ltp) || 0;
        const previousClose = Number(holding.previousClose) || 0;

        return {
          value:
            acc.value + Number(holding.marketValue * holding.forexRate || 0),
          previousValue:
            acc.previousValue + previousClose * quantity * forexRate,
          todayPl: acc.todayPl + (ltp - previousClose) * quantity * forexRate,
        };
      },
      { value: 0, previousValue: 0, todayPl: 0 },
    );

    const invested = Number(portfolio.invested) || 0;
    const pl = Number(portfolio.pl) || 0;

    return {
      name: portfolio.name,
      value: totals.value || Number(portfolio.marketValue) || 0,
      totalPlPercent: invested > 0 ? (pl / invested) * 100 : 0,
      todayPlPercent:
        totals.previousValue > 0
          ? (totals.todayPl / totals.previousValue) * 100
          : 0,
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
