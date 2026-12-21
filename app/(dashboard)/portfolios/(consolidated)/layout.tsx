import { Suspense } from "react";

import { redirect } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";

import PortfolioSummaryCard from "@/components/(dashboard)/portfolios/portfolio-summary-card";
import { PortfolioSummaryCardSkeleton } from "@/components/(dashboard)/portfolios/portfolio-summary-card.skeleton";
import PortfolioSummaryProvider from "@/components/(dashboard)/portfolios/portfolio-summary-provider";

export default function ConsolidatedPortfolioLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <PortfolioSummaryProvider>
      <Suspense fallback={<PortfolioSummaryCardSkeleton />}>
        <ConsolidatedSummaryHeader />
      </Suspense>
      {children}
    </PortfolioSummaryProvider>
  );
}

async function ConsolidatedSummaryHeader() {
  const portfolios = await getPortfolios();

  if (!portfolios || portfolios.length === 0) {
    redirect("/explore/nifty-indices");
  }

  if (portfolios.length === 1) {
    return null;
  }

  return <PortfolioSummaryCard portfolios={portfolios} />;
}
