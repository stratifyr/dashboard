import { notFound, redirect } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";

import PortfolioCard from "@/components/dashboard/portfolio-card";
import HoldingsAllocation from "@/components/dashboard/holdings-allocation";
import HoldingsIndustryAllocation from "@/components/dashboard/holdings-industry-allocation";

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
    <div className="px-4 flex flex-col gap-2 h-full">
      <PortfolioCard portfolio={portfolio} />
      <div className="flex flex-col md:flex-row md:h-[calc(100dvh-137px)] gap-2">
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
