import { StrategyCardSkeleton } from "@/components/dashboard/strategy-card.skeleton";
import { PortfolioMetricsTableSkeleton } from "@/components/dashboard/strategy-metrics-table.skeleton";

export default function Loading() {
  return (
    <>
      <StrategyCardSkeleton />
      <PortfolioMetricsTableSkeleton />
    </>
  );
}
