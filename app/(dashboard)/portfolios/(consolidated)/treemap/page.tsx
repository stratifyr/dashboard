import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";
import type { Portfolio } from "@/lib/types/portfolio";
import { getHoldingsTodayPL } from "@/lib/utils";

import type { PortfolioAllocation } from "@/components/(dashboard)/portfolios/treemap/holdings-treemap";
import PortfolioConsolidatedTreemap from "@/components/(dashboard)/portfolios/treemap/portfolio-consolidated-treemap";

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

  const portfolioAllocations = getPortfolioAllocations(portfolios);

  return (
    <PortfolioConsolidatedTreemap
      portfolios={portfolios}
      portfolioAllocations={portfolioAllocations}
    />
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
