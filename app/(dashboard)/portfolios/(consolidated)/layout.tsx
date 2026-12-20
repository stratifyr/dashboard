import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";
import PortfolioSummaryProvider from "@/components/dashboard/portfolio-summary-provider";
import DashboardLoadingSkeleton from "@/components/dashboard/dashboard-loading-skeleton";

export default function ConsolidatedPortfolioLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <ConsolidatedPortfolioLayoutContent>
        {children}
      </ConsolidatedPortfolioLayoutContent>
    </Suspense>
  );
}

async function ConsolidatedPortfolioLayoutContent({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const portfolios = await getPortfolios();

  if (!portfolios || portfolios.length === 0) {
    redirect("/explore/nifty-indices");
  }

  if (portfolios.length === 1) {
    return children;
  }

  return (
    <PortfolioSummaryProvider portfolios={portfolios}>
      {children}
    </PortfolioSummaryProvider>
  );
}
