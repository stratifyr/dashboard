import { redirect } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";
import HoldingsTreeMap from "@/components/dashboard/holdings-treemap";
import PortfoliosConsolidatedCard from "@/components/dashboard/portfolio-consolidated-card";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolios",
  description: "Consolidated holdings treemap across your portfolios",
};

export default async function Page() {
  const portfolios = await getPortfolios();

  if (!portfolios || portfolios.length === 0) {
    redirect("/explore/nifty-indices");
  }

  if (portfolios.length === 1) {
    redirect(`/portfolios/${portfolios[0].id}/treemap`);
  }

  const aggregatedSecurities = portfolios.flatMap((p) => p.holdings ?? []);

  // Derived from the plotted holdings (market value in INR, like the tile
  // sizes) so the percentages match the areas actually drawn on the treemap.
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

  const portfolioAllocations = portfolioValues.map((portfolio) => ({
    name: portfolio.name,
    allocation: totalValue > 0 ? (portfolio.value / totalValue) * 100 : 0,
    totalPlPercent: portfolio.totalPlPercent,
    todayPlPercent: portfolio.todayPlPercent,
  }));

  return (
    <div className="h-full px-4 flex flex-col gap-2 pb-4 md:pb-2">
      <PortfoliosConsolidatedCard portfolios={portfolios} />
      <HoldingsTreeMap
        securities={aggregatedSecurities}
        portfolioAllocations={portfolioAllocations}
      />
    </div>
  );
}
