"use client";

import { asINR, asPL, cn, getDurationLabel, parseYYYYMMDD } from "@/lib/utils";
import { Portfolio } from "@/lib/types/portfolio";
import { BackTest } from "@/lib/types/backtest";

import { Card, CardContent } from "@/components/ui/card";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
import { Badge } from "@/components/ui/badge";
import { Download, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";

type PortfolioBackTestCardProps = {
  portfolio: Portfolio;
  backTest: BackTest;
};

export default function PortfolioBackTestCard({
  portfolio,
  backTest,
}: PortfolioBackTestCardProps) {
  return (
    <div>
      <div className="relative">
        <Card className="p-2 rounded-md">
          <CardContent className="p-0 flex flex-col items-center justify-between gap-1">
            <div className="space-y-2 w-full">
              <div className="flex justify-between items-center px-5">
                <div className="flex items-center gap-2">
                  <h2 className="text-base md:text-lg font-semibold truncate">
                    Backtest {portfolio.name}
                  </h2>
                  <Badge
                    variant="outline"
                    className="text-xs flex items-center gap-1"
                  >
                    <Timer size={12} /> Last{" "}
                    {getDurationLabel(
                      parseYYYYMMDD(backTest.startDate),
                      parseYYYYMMDD(backTest.endDate),
                    )}
                  </Badge>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      const url = `/api${window.location.pathname}${window.location.search}`;
                      window.open(url, "_blank", "noopener,noreferrer");
                    }}
                    className="w-4 h-4 text-muted-foreground"
                  >
                    <Download />
                  </Button>
                </div>
                <DatePickerWithRange
                  startDate={backTest.startDate}
                  endDate={backTest.endDate}
                />
              </div>

              <div className="flex flex-row text-sm justify-between px-20">
                <div className="space-y-2 w-1/3">
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <span className="text-muted-foreground">
                      Portfolio Size
                    </span>
                    <span className="text-right tabular-nums">
                      {portfolio.strategy?.noOfHoldings} (Equal Weight)
                    </span>
                  </div>
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <span className="text-muted-foreground">
                      Rebalance Strategy
                    </span>
                    <span className="text-right tabular-nums">
                      Weekly (1-{(portfolio.strategy?.noOfHoldings ?? 0) * 2}{" "}
                      Ranks)
                    </span>
                  </div>

                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <span className="text-muted-foreground">Total Trades</span>
                    <span className="text-right tabular-nums">
                      {backTest.trades} ({backTest.tradeDays} Days)
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-1 justify-center items-center w-1/4">
                  <span className="text-sm text-muted-foreground">
                    Strategy Return
                  </span>
                  <span
                    className={cn(
                      "text-xl font-bold",
                      Number(backTest.pl) >= 0 ? "text-profit" : "text-loss",
                    )}
                  >
                    {asPL(Number(backTest.pl))}
                  </span>
                </div>

                <div className="space-y-2 w-1/3">
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <span className="text-muted-foreground">STT Charges</span>
                    <span className="text-right tabular-nums">
                      {asINR(Number(Number(backTest.stt).toFixed(0)))} INR
                    </span>
                  </div>

                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <span className="text-muted-foreground">Investment</span>
                    <span className="text-right tabular-nums">
                      {asINR(Number(Number(backTest.investment).toFixed(0)))}{" "}
                      INR
                    </span>
                  </div>

                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <span className="text-muted-foreground">Final Value</span>
                    <span
                      className={cn(
                        "text-right font-semibold tabular-nums",
                        Number(backTest.pl) >= 0 ? "text-profit" : "text-loss",
                      )}
                    >
                      {asINR(Number(Number(backTest.value).toFixed(0)))} INR
                    </span>
                  </div>
                </div>
              </div>

              <div className=" p-2">
                <div className="flex flex-row justify-between px-10 items-center text-xs">
                  {backTest.benchMarks?.map((b) => (
                    <div
                      key={b.name}
                      className="flex flex-row gap-2 items-center justify-center"
                    >
                      <span className="text-muted-foreground">{b.name}</span>
                      <span className="tabular-nums">{asPL(Number(b.pl))}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>{" "}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
