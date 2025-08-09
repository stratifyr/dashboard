import { notFound } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";
import HoldingsTreeMap from "@/components/dashboard/holdings-treemap";
import PortfoliosConsolidatedCard from "@/components/dashboard/portfolio-consolidted-card";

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
      <HoldingsTreeMap securities={aggregatedSecurities} />
    </div>
  );
}
