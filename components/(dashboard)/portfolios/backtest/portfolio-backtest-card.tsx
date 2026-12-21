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
          <CardContent className="p-0 flex flex-row items-center gap-3">
            <div className="flex min-w-0 shrink-0 flex-col justify-center gap-2">
              <div className="flex min-w-0 flex-row items-center gap-2">
                <h2 className="text-base md:text-lg font-semibold truncate">
                  Backtest {portfolio.name}
                </h2>
              </div>
              <div className="text-xs text-muted-foreground flex flex-row items-center">
                <Label className="whitespace-nowrap">
                  {portfolio.universe.name} | {portfolio.strategy.name}
                </Label>
              </div>
            </div>
            <dl className="hidden sm:flex flex-1 min-w-0 flex-row items-center justify-evenly gap-2 text-sm pt-2">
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
                containerClassName="hidden lg:flex"
              />

              <Stat
                label="Rebalance Rule"
                value={`Weekly (1-${
                  (portfolio.strategy?.noOfHoldings ?? 0) * 2
                } Ranks)`}
                containerClassName="hidden lg:flex"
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
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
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
  containerClassName,
}: {
  label: string;
  value: string;
  className?: string;
  containerClassName?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-center",
        containerClassName,
      )}
    >
      <dt className="text-muted-foreground truncate">{label}</dt>

      <dd className={cn("font-medium tabular-nums truncate", className)}>
        {value}
      </dd>
    </div>
  );
}
