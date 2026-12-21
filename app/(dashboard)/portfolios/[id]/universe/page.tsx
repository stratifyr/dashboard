import { notFound } from "next/navigation";

import { UniverseTable } from "@/components/(dashboard)/portfolios/universe/universe-table";
import UniverseCard from "@/components/(dashboard)/portfolios/universe/universe-card";
import { getSecurities } from "@/lib/api/security";
import { getMetrics } from "@/lib/api/metric";
import { getStrategyByPortfolioID } from "@/lib/api/strategy";
import { getUniverseByPortfolioID } from "@/lib/api/universe";
import type { Metadata } from "next";
import { getPortfolioByID } from "@/lib/api/portfolio";

export const metadata: Metadata = {
  title: "Universe",
  description: "Securities in this portfolio's universe",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [portfolio, universe, strategy, metrics, securities] =
    await Promise.all([
      getPortfolioByID(Number(id)),
      getUniverseByPortfolioID(Number(id)),
      getStrategyByPortfolioID(Number(id)),
      getMetrics(),
      getSecurities(),
    ]);

  if (
    portfolio == null ||
    universe == null ||
    strategy == null ||
    metrics == null ||
    securities == null
  ) {
    notFound();
  }

  return (
    <>
      <UniverseCard
        portfolio={portfolio}
        universe={universe}
        strategy={strategy}
        metrics={metrics}
      />
      <UniverseTable
        universe={universe}
        strategy={strategy}
        securities={securities}
      />
    </>
  );
}
