import { Suspense } from "react";
import { notFound } from "next/navigation";

import { UniverseTable } from "@/components/dashboard/universe-table";
import UniverseCard from "@/components/dashboard/universe-card";
import { getSecurities } from "@/lib/api/security";
import { getMetrics } from "@/lib/api/metric";
import { getStrategyByPortfolioID } from "@/lib/api/strategy";
import { getUniverseByPortfolioID } from "@/lib/api/universe";
import DashboardLoadingSkeleton from "@/components/dashboard/dashboard-loading-skeleton";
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

  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <UniverseContent id={id} />
    </Suspense>
  );
}

async function UniverseContent({ id }: { id: string }) {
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
    <div className="h-full px-4 flex flex-col gap-2">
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
    </div>
  );
}
