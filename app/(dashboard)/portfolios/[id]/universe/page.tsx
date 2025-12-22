import { notFound } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";
import { getPortfolioUniverse } from "@/lib/api/portfolio-universe";
import { UniverseTable } from "@/components/dashboard/universe-table";
import UniverseCard from "@/components/dashboard/universe-card";
import { getSecurities } from "@/lib/api/security";
import { getMetrics } from "@/lib/api/metric";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [portfolio, portfolioUniverse, metrics, securities] = await Promise.all(
    [
      getPortfolioByID(Number(id)),
      getPortfolioUniverse(Number(id)),
      getMetrics(),
      getSecurities(),
    ],
  );

  if (
    portfolio == null ||
    portfolioUniverse == null ||
    metrics == null ||
    securities == null
  ) {
    notFound();
  }

  return (
    <div className="h-full px-4 flex flex-col gap-2 h-full">
      <UniverseCard
        portfolio={portfolio}
        universe={portfolioUniverse}
        metrics={metrics}
      />
      <UniverseTable
        portfolio={portfolio}
        universe={portfolioUniverse}
        securities={securities}
      />
    </div>
  );
}
