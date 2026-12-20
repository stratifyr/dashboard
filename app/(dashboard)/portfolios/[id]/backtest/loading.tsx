import { PortfolioBackTestCardSkeleton } from "@/components/dashboard/portfolio-backtest-card.skeleton";
import { BackTestAreaChartSkeleton } from "@/components/dashboard/backtest-area-chart.skeleton";

export default function Loading() {
  return (
    <>
      <PortfolioBackTestCardSkeleton />
      <BackTestAreaChartSkeleton />
    </>
  );
}
