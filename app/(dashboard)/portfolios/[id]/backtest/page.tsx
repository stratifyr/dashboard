import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { startOfDay } from "date-fns";

import { formatDate, parseYYYYMMDD } from "@/lib/utils";
import { getPortfolioByID } from "@/lib/api/portfolio";
import { postBackTest } from "@/lib/api/backtest";
import { BackTestCreate } from "@/lib/types/backtest";

import PortfolioBackTestCard from "@/components/dashboard/portfolio-backtest-card";
import { BackTestAreaChart } from "@/components/dashboard/backtest-area-chart";
import DashboardLoadingSkeleton from "@/components/dashboard/dashboard-loading-skeleton";
import type { Metadata } from "next";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ start: string; end: string }>;
};

export const metadata: Metadata = {
  title: "Backtest",
  description: "Backtest results for this portfolio",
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

  return (
    <Suspense
      key={`${formatDate(startDate)}-${formatDate(endDate)}`}
      fallback={<DashboardLoadingSkeleton />}
    >
      <BackTestContent id={id} startDate={startDate} endDate={endDate} />
    </Suspense>
  );
}

async function BackTestContent({
  id,
  startDate,
  endDate,
}: {
  id: string;
  startDate: Date;
  endDate: Date;
}) {
  const portfolio = await getPortfolioByID(Number(id));

  if (portfolio == null) {
    notFound();
  }

  const payload: BackTestCreate = {
    portfolioId: portfolio?.id,
    buffer:
      (portfolio?.strategy?.rebalanceInterval ?? 0) > 5
        ? 0
        : (portfolio?.strategy?.noOfHoldings ?? 0),
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
  };

  const backTest = await postBackTest(payload);

  if (backTest == null) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-2 px-4 md:h-[calc(100svh-56px)] md:min-h-0">
      <PortfolioBackTestCard portfolio={portfolio} backTest={backTest} />
      <BackTestAreaChart backtest={backTest} />
    </div>
  );
}
