import { notFound } from "next/navigation";

import { getMetrics } from "@/lib/api/metric";
import { getStrategyByPortfolioID } from "@/lib/api/strategy";
import StrategyCard from "@/components/dashboard/strategy-card";
import { PortfolioMetricsTable } from "@/components/dashboard/strategy-metrics-table";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [strategy, metrics] = await Promise.all([
    getStrategyByPortfolioID(Number(id)),
    getMetrics(),
  ]);

  if (strategy == null || metrics == null) {
    notFound();
  }

  return (
    <div className="h-full px-4 flex flex-col gap-2 h-full">
      <StrategyCard strategy={strategy} />
      <PortfolioMetricsTable strategy={strategy} metrics={metrics} />
    </div>
  );
}
