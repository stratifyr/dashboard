"use client";

import { useEffect, useState } from "react";

import { BackTest } from "@/lib/types/backtest";
import { Portfolio } from "@/lib/types/portfolio";

import PortfolioBackTestCard from "@/components/dashboard/portfolio-backtest-card";
import { BackTestAreaChart } from "@/components/dashboard/backtest-area-chart";
import { Spinner } from "@/components/ui/spinner";

type BacktestViewProps = {
  portfolio: Portfolio;
  id: string;
  start: string;
  end: string;
};

export function BacktestView({ portfolio, id, start, end }: BacktestViewProps) {
  const [backTest, setBackTest] = useState<BackTest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    fetch(`/api/portfolios/${id}/backtest`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ start, end }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.message ?? "Failed to run backtest");
        }
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setBackTest(data);
      })
      .catch((e) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Failed to run backtest");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, start, end]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (error || !backTest) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
        {error ?? "Failed to run backtest"}
      </div>
    );
  }

  return (
    <div className="h-full px-4 flex flex-col gap-2">
      <PortfolioBackTestCard portfolio={portfolio} backTest={backTest} />
      <BackTestAreaChart backtest={backTest} />
    </div>
  );
}
