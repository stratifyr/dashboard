import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";
import PortfoliosConsolidatedCard from "@/components/dashboard/portfolio-consolidated-card";
import { HoldingsConsolidatedTable } from "@/components/dashboard/holdings-consolidated-table";
import DashboardLoadingSkeleton from "@/components/dashboard/dashboard-loading-skeleton";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolio Holdings",
  description: "Holdings across all your portfolios",
};

export default function Page() {
  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <HoldingsContent />
    </Suspense>
  );
}

async function HoldingsContent() {
  const portfolios = await getPortfolios();

  if (!portfolios || portfolios.length === 0) {
    redirect("/explore/nifty-indices");
  }

  if (portfolios.length === 1) {
    redirect(`/portfolios/${portfolios[0].id}/holdings`);
  }

  const aggregatedSecurities = portfolios.flatMap((p) => p.holdings ?? []);

  return (
    <div className="h-full px-4 flex flex-col gap-2">
      <PortfoliosConsolidatedCard portfolios={portfolios} />
      <HoldingsConsolidatedTable
        portfolios={portfolios}
        securities={aggregatedSecurities}
      />
    </div>
  );
}
