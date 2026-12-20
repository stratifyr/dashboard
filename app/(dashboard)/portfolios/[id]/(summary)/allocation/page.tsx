import { notFound, redirect } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";
import HoldingsAllocation from "@/components/dashboard/holdings-allocation";
import HoldingsIndustryAllocation from "@/components/dashboard/holdings-industry-allocation";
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

  const portfolio = await getPortfolioByID(Number(id));

  if (!portfolio) {
    notFound();
  }

  const canShowAllocationPage = portfolio.invested > 0;

  if (!canShowAllocationPage) {
    redirect(`/portfolios/${id}/holdings`);
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-2 md:flex-row">
      <HoldingsIndustryAllocation
        className="w-full md:w-1/2"
        securities={portfolio.holdings || []}
      />
      <HoldingsAllocation
        className="w-full md:w-1/2"
        securities={portfolio.holdings || []}
      />
    </div>
  );
}
