import { notFound, redirect } from "next/navigation";

import { formatDate } from "@/lib/utils";
import { getPortfolioByID } from "@/lib/api/portfolio";
import { getBacktestBounds, parseBacktestParams } from "@/lib/api/backtest";

import { BacktestView } from "@/components/dashboard/backtest-view";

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

  return (
    <BacktestView
      portfolio={portfolio}
      id={id}
      start={formatDate(range.startDate)}
      end={formatDate(range.endDate)}
    />
  );
}
