"use client";

import { useState, useTransition } from "react";

import { toast } from "sonner";

import type { BackTest } from "@/lib/types/backtest";
import type { Portfolio } from "@/lib/types/portfolio";

import { BackTestAreaChart } from "@/components/(dashboard)/portfolios/backtest/backtest-area-chart";
import { BackTestAreaChartSkeleton } from "@/components/(dashboard)/portfolios/backtest/backtest-area-chart.skeleton";
import PortfolioBackTestCard from "@/components/(dashboard)/portfolios/backtest/portfolio-backtest-card";
import { PortfolioBackTestCardSkeleton } from "@/components/(dashboard)/portfolios/backtest/portfolio-backtest-card.skeleton";

type BackTestViewProps = {
  portfolio: Portfolio;
  initialBackTest: BackTest;
};

export default function BackTestView({
  portfolio,
  initialBackTest,
}: BackTestViewProps) {
  const [backTest, setBackTest] = useState(initialBackTest);
  const [isPending, startTransition] = useTransition();

  const handleRangeChange = (startDate: string, endDate: string) => {
    startTransition(async () => {
      try {
        const response = await fetch(
          `/api/portfolios/${portfolio.id}/backtest`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ startDate, endDate }),
          },
        );

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.message ?? "Failed to load backtest");
        }

        setBackTest(data as BackTest);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load backtest",
        );
      }
    });
  };

  if (isPending) {
    return (
      <>
        <PortfolioBackTestCardSkeleton />
        <BackTestAreaChartSkeleton />
      </>
    );
  }

  return (
    <>
      <PortfolioBackTestCard portfolio={portfolio} backTest={backTest} />
      <BackTestAreaChart
        backtest={backTest}
        onRangeChange={handleRangeChange}
      />
    </>
  );
}
