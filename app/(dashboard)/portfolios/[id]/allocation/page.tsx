import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";

import PortfolioCard from "@/components/dashboard/portfolio-card";
import HoldingsAllocation from "@/components/dashboard/holdings-allocation";
import HoldingsIndustryAllocation from "@/components/dashboard/holdings-industry-allocation";
import DashboardLoadingSkeleton from "@/components/dashboard/dashboard-loading-skeleton";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Allocation",
  description: "Asset allocation for this portfolio",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <AllocationContent id={id} />
    </Suspense>
  );
}

async function AllocationContent({ id }: { id: string }) {
  const portfolio = await getPortfolioByID(Number(id));

  if (!portfolio) {
    notFound();
  }

  const canShowAllocationPage = portfolio.invested > 0;

  if (!canShowAllocationPage) {
    redirect(`/portfolios/${id}/holdings`);
  }

  return (
    <div className="px-4 flex flex-col gap-0 h-full">
      <PortfolioCard portfolio={portfolio} />
      <div className="flex flex-col md:flex-row md:h-[calc(100dvh-120px)] gap-2">
        <HoldingsIndustryAllocation
          className="w-full md:w-1/2"
          securities={portfolio.holdings || []}
        />
        <HoldingsAllocation
          className="w-full md:w-1/2"
          securities={portfolio.holdings || []}
        />
      </div>
    </div>
  );
}
