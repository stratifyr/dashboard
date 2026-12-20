import { redirect } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";

import HoldingsAllocation from "@/components/dashboard/holdings-allocation";
import HoldingsIndustryAllocation from "@/components/dashboard/holdings-industry-allocation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolio Allocation",
  description: "Asset allocation across all your portfolios",
};

export default async function Page() {
  const portfolios = await getPortfolios();

  if (!portfolios || portfolios.length === 0) {
    redirect("/explore/nifty-indices");
  }

  if (portfolios.length === 1) {
    redirect(`/portfolios/${portfolios[0].id}/allocation`);
  }

  const aggregatedSecurities = portfolios.flatMap((p) => p.holdings ?? []);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-2 md:flex-row">
      <HoldingsIndustryAllocation
        className="w-full md:w-1/2"
        securities={aggregatedSecurities}
      />
      <HoldingsAllocation
        className="w-full md:w-1/2"
        securities={aggregatedSecurities}
      />
    </div>
  );
}
