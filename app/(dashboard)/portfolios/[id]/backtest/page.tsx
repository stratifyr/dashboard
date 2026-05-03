import { notFound, redirect } from "next/navigation";

import { formatDate, parseYYYYMMDD } from "@/lib/utils";
import { getPortfolioByID } from "@/lib/api/portfolio";
import { postBackTest } from "@/lib/api/backtest";
import { BackTestCreate } from "@/lib/types/backtest";

import PortfolioBackTestCard from "@/components/dashboard/portfolio-backtest-card";
import { BackTestAreaChart } from "@/components/dashboard/backtest-area-chart";
import { startOfDay } from "date-fns";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ start: string; end: string }>;
};

export default async function Page({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { start, end } = await searchParams;

  const today = startOfDay(new Date());
  const oneYearAgo = startOfDay(new Date());
  oneYearAgo.setFullYear(today.getFullYear() - 1);
  const threeYearsAgo = startOfDay(new Date());
  threeYearsAgo.setFullYear(today.getFullYear() - 3);

  const startDate = start && parseYYYYMMDD(start);
  const endDate = end && parseYYYYMMDD(end);

  const isInvalid =
    !startDate ||
    !endDate ||
    isNaN(startDate.getTime()) ||
    isNaN(endDate.getTime()) ||
    startDate < threeYearsAgo ||
    endDate > today ||
    startDate > endDate;

  if (isInvalid) {
    redirect(
      `/portfolios/${id}/backtest?start=${formatDate(oneYearAgo)}&end=${formatDate(today)}`,
    );
  }

  const portfolio = await getPortfolioByID(Number(id));

  if (portfolio == null) {
    notFound();
  }

  const payload: BackTestCreate = {
    universeId: portfolio?.universeId,
    strategyId: portfolio?.strategyId,
    rebalanceInterval: portfolio?.rebalanceInterval,
    noOfHoldings: portfolio?.noOfHoldings,
    buffer: portfolio?.rebalanceInterval > 5 ? 0 : portfolio?.noOfHoldings,
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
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
