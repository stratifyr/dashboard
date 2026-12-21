import { BackTestAreaChartSkeleton } from "@/components/(dashboard)/portfolios/backtest/backtest-area-chart.skeleton";
import { PortfolioBackTestCardSkeleton } from "@/components/(dashboard)/portfolios/backtest/portfolio-backtest-card.skeleton";

export default function Loading() {
  return (
    <>
      <PortfolioBackTestCardSkeleton />
      <BackTestAreaChartSkeleton />
    </>
  );
}
