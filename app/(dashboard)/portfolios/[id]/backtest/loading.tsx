import { PortfolioBackTestCardSkeleton } from "@/components/(dashboard)/portfolios/backtest/portfolio-backtest-card.skeleton";
import { BackTestAreaChartSkeleton } from "@/components/(dashboard)/portfolios/backtest/backtest-area-chart.skeleton";

export default function Loading() {
  return (
    <>
      <PortfolioBackTestCardSkeleton />
      <BackTestAreaChartSkeleton />
    </>
  );
}
