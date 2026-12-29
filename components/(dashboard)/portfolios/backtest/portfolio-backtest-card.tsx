"use client";

import { useState } from "react";

import { EllipsisVertical } from "lucide-react";

import { BackTest } from "@/lib/types/backtest";
import { Portfolio } from "@/lib/types/portfolio";
import { asPL, cn } from "@/lib/utils";

import { PortfolioDeleteForm } from "@/components/(dashboard)/portfolios/portfolio-delete-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";

type PortfolioBackTestCardProps = {
  portfolio: Portfolio;
  backTest: BackTest;
};

export default function PortfolioBackTestCard({
  portfolio,
  backTest,
}: PortfolioBackTestCardProps) {
  const [deletePortfolioDialogOpen, setDeletePortfolioDialogOpen] =
    useState(false);

  const isProfit = Number(backTest.pl) >= 0;

  return (
    <>
      <div className="relative shrink-0">
        <Card className="rounded-none border-0 border-b px-2 pt-0 pb-2 shadow-none">
          <CardContent className="p-0 flex min-w-0 flex-col items-stretch gap-3 xl:flex-row xl:items-center">
            <div className="flex w-full min-w-0 flex-col gap-1.5 xl:w-auto xl:max-w-[320px] xl:shrink-0">
              <div className="flex min-w-0 flex-wrap items-center gap-2 pr-8">
                <h2 className="min-w-0 max-w-full truncate text-base font-semibold md:text-lg">
                  Backtest {portfolio.name}
                </h2>
              </div>
              <div className="text-xs text-muted-foreground flex min-w-0 max-w-full flex-row items-center">
                <Label className="block max-w-full truncate">
                  {portfolio.universe.name} | {portfolio.strategy.name}
                </Label>
              </div>
            </div>
            <dl className="grid w-full min-w-0 grid-cols-2 gap-x-4 gap-y-3 text-sm lg:grid-cols-4 lg:gap-x-2 xl:flex xl:flex-1 xl:items-center xl:justify-evenly xl:gap-2">
              <Stat
                label="Absolute Return"
                value={asPL(Number(backTest.pl))}
                className={
                  isProfit ? "text-profit font-bold" : "text-loss font-bold"
                }
              />
              <Stat
                label="Portfolio Size"
                value={`${portfolio.strategy?.noOfHoldings} (Equal Weight)`}
              />

              <Stat
                label="Rebalance Rule"
                value={`Weekly (1-${
                  (portfolio.strategy?.noOfHoldings ?? 0) * 2
                } Ranks)`}
              />

              <Stat
                label="Total Trades"
                value={`${backTest.trades} (${backTest.tradeDays} Days)`}
              />
            </dl>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="p-0 w-6 h-6 flex items-center justify-center text-xs absolute top-2 right-2"
                  aria-label="Portfolio actions"
                >
                  <EllipsisVertical size={14} />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    const params = new URLSearchParams({
                      start: backTest.startDate,
                      end: backTest.endDate,
                    });
                    const url = `/api/portfolios/${portfolio.id}/backtest?${params.toString()}`;
                    window.open(url, "_blank", "noopener,noreferrer");
                  }}
                >
                  Export PDF
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setDeletePortfolioDialogOpen(true)}
                >
                  Delete Portfolio
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={deletePortfolioDialogOpen}
        onOpenChange={setDeletePortfolioDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg max-h-[calc(100dvh-2rem)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
          </DialogHeader>

          <PortfolioDeleteForm
            portfolio={portfolio}
            onSuccess={() => setDeletePortfolioDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

function Stat({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-center">
      <dt
        className="w-full truncate text-xs text-muted-foreground sm:text-sm"
        title={label}
      >
        {label}
      </dt>

      <dd
        className={cn("w-full truncate font-medium tabular-nums", className)}
        title={value}
      >
        {value}
      </dd>
    </div>
  );
}
