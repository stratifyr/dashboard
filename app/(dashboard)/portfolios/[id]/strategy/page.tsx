import { notFound } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";
import { getMetrics } from "@/lib/api/metric";
import StrategyCard from "@/components/dashboard/strategy-card";
import { PortfolioMetricsTable } from "@/components/dashboard/strategy-metrics-table";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [portfolio, metrics] = await Promise.all([
    getPortfolioByID(Number(id)),
    getMetrics(),
  ]);

  if (portfolio == null || metrics == null) {
    notFound();
  }

  return (
    <div className="h-full px-4 lg:px-6 flex flex-col gap-2 h-full">
      <StrategyCard portfolio={portfolio} />
      <PortfolioMetricsTable portfolio={portfolio} metrics={metrics} />
    </div>
  );
}
