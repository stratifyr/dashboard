import { notFound } from "next/navigation";

import { formatDate } from "@/lib/utils";
import { getPortfolioByID } from "@/lib/api/portfolio";
import { postBackTest } from "@/lib/api/backtest";
import { BackTestCreate } from "@/lib/types/backtest";

import PortfolioBackTestCard from "@/components/dashboard/portfolio-backtest-card";
import { BackTestAreaChart } from "@/components/dashboard/backtest-area-chart";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const portfolio = await getPortfolioByID(Number(id));

  if (portfolio == null) {
    notFound();
  }

  const today = new Date();
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(today.getFullYear() - 1);

  const payload: BackTestCreate = {
    universeId: portfolio?.universeId,
    strategyId: portfolio?.strategyId,
    rebalanceInterval: portfolio?.rebalanceInterval,
    noOfHoldings: portfolio?.noOfHoldings,
    buffer: portfolio?.rebalanceInterval > 5 ? 0 : 2 * portfolio?.noOfHoldings,
    startDate: formatDate(oneYearAgo),
    endDate: formatDate(today),
  };

  const backTest = await postBackTest(payload);

  if (backTest == null) {
    notFound();
  }

  return (
    <div className="h-full px-4 flex flex-col gap-2 h-full">
      <PortfolioBackTestCard portfolio={portfolio} backTest={backTest} />
      <BackTestAreaChart backtest={backTest} />
    </div>
  );
}
