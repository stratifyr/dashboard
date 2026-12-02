import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";

import PortfoliosConsolidatedCard from "@/components/dashboard/portfolio-consolidated-card";
import HoldingsAllocation from "@/components/dashboard/holdings-allocation";
import HoldingsIndustryAllocation from "@/components/dashboard/holdings-industry-allocation";
import DashboardLoadingSkeleton from "@/components/dashboard/dashboard-loading-skeleton";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolio Allocation",
  description: "Asset allocation across all your portfolios",
};

export default function Page() {
  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <AllocationContent />
    </Suspense>
  );
}

async function AllocationContent() {
  const portfolios = await getPortfolios();

  if (!portfolios || portfolios.length === 0) {
    redirect("/explore/nifty-indices");
  }

  if (portfolios.length === 1) {
    redirect(`/portfolios/${portfolios[0].id}/allocation`);
  }

  const aggregatedSecurities = portfolios.flatMap((p) => p.holdings ?? []);

  return (
    <div className="h-full px-4 flex flex-col gap-2 pb-4 md:pb-2">
      <PortfoliosConsolidatedCard portfolios={portfolios} />
      <div className="flex flex-col md:flex-row h-full gap-2">
        <HoldingsIndustryAllocation
          className="w-full md:w-1/2"
          securities={aggregatedSecurities}
        />
        <HoldingsAllocation
          className="w-full md:w-1/2"
          securities={aggregatedSecurities}
        />
      </div>
    </div>
  );
}
