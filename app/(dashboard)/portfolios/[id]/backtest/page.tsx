import { notFound } from "next/navigation";
import { startOfDay } from "date-fns";

import { formatDate } from "@/lib/utils";
import { getPortfolioByID } from "@/lib/api/portfolio";
import { postBackTest } from "@/lib/api/backtest";
import { BackTestCreate } from "@/lib/types/backtest";

import BackTestView from "@/components/(dashboard)/portfolios/backtest/backtest-view";
import type { Metadata } from "next";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Backtest",
  description: "Backtest results for this portfolio",
};

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  const portfolio = await getPortfolioByID(Number(id));

  if (portfolio == null) {
    notFound();
  }

  const today = startOfDay(new Date());
  const oneYearAgo = startOfDay(new Date());
  oneYearAgo.setFullYear(today.getFullYear() - 1);

  const payload: BackTestCreate = {
    portfolioId: portfolio.id,
    buffer:
      (portfolio.strategy?.rebalanceInterval ?? 0) > 5
        ? 0
        : (portfolio.strategy?.noOfHoldings ?? 0),
    startDate: formatDate(oneYearAgo),
    endDate: formatDate(today),
  };

  const backTest = await postBackTest(payload);

  if (backTest == null) {
    notFound();
  }

  return <BackTestView portfolio={portfolio} initialBackTest={backTest} />;
}
