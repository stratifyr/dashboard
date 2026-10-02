import { notFound, redirect } from "next/navigation";

import { formatDate } from "@/lib/utils";
import { getPortfolioByID } from "@/lib/api/portfolio";
import {
  buildBacktestPayload,
  getBacktestBounds,
  parseBacktestParams,
  postBackTest,
} from "@/lib/api/backtest";

import PortfolioBackTestCard from "@/components/dashboard/portfolio-backtest-card";
import { BackTestAreaChart } from "@/components/dashboard/backtest-area-chart";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ start: string; end: string }>;
};

export default async function Page({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { start, end } = await searchParams;

  const range = parseBacktestParams(start, end);

  if (!range) {
    const { today, oneYearAgo } = getBacktestBounds();
    redirect(
      `/portfolios/${id}/backtest?start=${formatDate(oneYearAgo)}&end=${formatDate(today)}`,
    );
  }

  const portfolio = await getPortfolioByID(Number(id));

  if (portfolio == null) {
    notFound();
  }

  const payload = buildBacktestPayload(portfolio, range.startDate, range.endDate);
  const backTest = await postBackTest(payload);

  if (backTest == null) {
    notFound();
  }

  return (
    <div className="h-full px-4 flex flex-col gap-2">
      <PortfolioBackTestCard portfolio={portfolio} backTest={backTest} />
      <BackTestAreaChart backtest={backTest} />
    </div>
  );
}
