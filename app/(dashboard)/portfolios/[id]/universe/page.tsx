import { notFound } from "next/navigation";

import { UniverseTable } from "@/components/dashboard/universe-table";
import UniverseCard from "@/components/dashboard/universe-card";
import { getSecurities } from "@/lib/api/security";
import { getMetrics } from "@/lib/api/metric";
import { getStrategyByPortfolioID } from "@/lib/api/strategy";
import { getUniverseByPortfolioID } from "@/lib/api/universe";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [universe, strategy, metrics, securities] = await Promise.all([
    getUniverseByPortfolioID(Number(id)),
    getStrategyByPortfolioID(Number(id)),
    getMetrics(),
    getSecurities(),
  ]);

  if (
    universe == null ||
    strategy == null ||
    metrics == null ||
    securities == null
  ) {
    notFound();
  }

  return (
    <div className="h-full px-4 flex flex-col gap-2 h-full">
      <UniverseCard universe={universe} strategy={strategy} metrics={metrics} />
      <UniverseTable
        universe={universe}
        strategy={strategy}
        securities={securities}
      />
    </div>
  );
}
