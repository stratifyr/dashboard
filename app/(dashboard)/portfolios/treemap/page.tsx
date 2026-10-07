import { redirect } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";
import HoldingsTreeMap from "@/components/dashboard/holdings-treemap";
import PortfoliosConsolidatedCard from "@/components/dashboard/portfolio-consolidated-card";
import type { Metadata } from "next";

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

  const aggregatedSecurities = portfolios.flatMap((p) => p.holdings ?? []);

  return (
    <div className="h-full px-4 flex flex-col gap-2 pb-4 md:pb-2">
      <PortfoliosConsolidatedCard portfolios={portfolios} />
      <HoldingsTreeMap securities={aggregatedSecurities} />
    </div>
  );
}
