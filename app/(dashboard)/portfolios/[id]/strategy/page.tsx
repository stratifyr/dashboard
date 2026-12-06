import { Suspense } from "react";
import { notFound } from "next/navigation";

import { getMetrics } from "@/lib/api/metric";
import { getPortfolioByID } from "@/lib/api/portfolio";
import { getStrategyByPortfolioID } from "@/lib/api/strategy";
import StrategyCard from "@/components/dashboard/strategy-card";
import { PortfolioMetricsTable } from "@/components/dashboard/strategy-metrics-table";
import DashboardLoadingSkeleton from "@/components/dashboard/dashboard-loading-skeleton";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Strategy",
  description: "Strategy and metrics for this portfolio",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <StrategyContent id={id} />
    </Suspense>
  );
}

async function StrategyContent({ id }: { id: string }) {
  const [strategy, metrics, portfolio] = await Promise.all([
    getStrategyByPortfolioID(Number(id)),
    getMetrics(),
    getPortfolioByID(Number(id)),
  ]);

  if (strategy == null || metrics == null || portfolio == null) {
    notFound();
  }

  return (
    <div className="h-full px-4 flex flex-col gap-2">
      <StrategyCard
        portfolio={portfolio}
        strategy={strategy}
        metrics={metrics}
      />
      <PortfolioMetricsTable strategy={strategy} />
    </div>
  );
}
