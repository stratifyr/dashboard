import { notFound } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";

import PortfoliosConsolidatedCard from "@/components/dashboard/portfolio-consolidted-card";
import HoldingsAllocation from "@/components/dashboard/holdings-industry-allocation";
import HoldingsIndustryAllocation from "@/components/dashboard/holdings-allocation";

export default async function Page() {
  const portfolios = await getPortfolios();

  if (portfolios == null) {
    notFound();

    return;
  }

  const aggregatedSecurities = portfolios.flatMap((p) => p.portfolioSecurities);

  return (
    <div className="h-full px-4 flex flex-col gap-2 pb-4 md:pb-2">
      <PortfoliosConsolidatedCard portfolios={portfolios} />
      <div className="flex flex-col md:flex-row h-full gap-2">
        <HoldingsAllocation
          className="w-full md:w-1/2"
          securities={aggregatedSecurities}
        />
        <HoldingsIndustryAllocation
          className="w-full md:w-1/2"
          securities={aggregatedSecurities}
        />
      </div>
    </div>
  );
}
