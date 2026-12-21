import { StrategyCardSkeleton } from "@/components/(dashboard)/portfolios/strategy/strategy-card.skeleton";
import { StrategyMetricsTableSkeleton } from "@/components/(dashboard)/portfolios/strategy/strategy-metrics-table.skeleton";

export default function Loading() {
  return (
    <>
      <StrategyCardSkeleton />
      <StrategyMetricsTableSkeleton />
    </>
  );
}
