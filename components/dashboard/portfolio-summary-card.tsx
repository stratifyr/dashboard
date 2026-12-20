"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Box, Briefcase, Calendar, EllipsisVertical } from "lucide-react";

import { asINR, cn, formatCurrency, getHoldingsTodayPL } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ColorMetric } from "@/components/dashboard/holdings-treemap";
import type { Portfolio } from "@/lib/types/portfolio";

export type PortfolioSummaryCardProps =
  | {
      portfolio: Portfolio;
      colorMetric?: ColorMetric;
    }
  | {
      portfolios: Portfolio[];
      colorMetric?: ColorMetric;
    };

export default function PortfolioSummaryCard(props: PortfolioSummaryCardProps) {
  const isConsolidated = "portfolios" in props;
  const portfolioList = isConsolidated ? props.portfolios : [props.portfolio];
  const singlePortfolio = isConsolidated ? null : props.portfolio;
  const colorMetric = props.colorMetric ?? "total";

  const [deletePortfolioDialogOpen, setDeletePortfolioDialogOpen] =
    useState(false);
  const [editPortfolioDialogOpen, setEditPortfolioDialogOpen] = useState(false);

  const totalHoldings = portfolioList.reduce(
    (sum, portfolio) => sum + (portfolio.strategy?.noOfHoldings ?? 0),
    0,
  );

  const totalCashBalance = portfolioList.reduce(
    (sum, portfolio) => sum + Number(portfolio.cashBalance ?? 0),
    0,
  );

  const totalInvestment = portfolioList.reduce(
    (sum, portfolio) => sum + Number(portfolio.invested),
    0,
  );

  const totalValue = portfolioList.reduce(
    (sum, portfolio) => sum + Number(portfolio.marketValue),
    0,
  );

  const totals = portfolioList.reduce(
    (acc, portfolio) => {
      const { todayPl, previousValue } = getHoldingsTodayPL(portfolio.holdings);

      return {
        todayPl: acc.todayPl + todayPl,
        previousValue: acc.previousValue + previousValue,
        pl: acc.pl + Number(portfolio.pl),
        invested: acc.invested + Number(portfolio.invested),
      };
    },
    { todayPl: 0, previousValue: 0, pl: 0, invested: 0 },
  );

  const isToday = colorMetric === "today";
  const profitLoss = isToday ? totals.todayPl : totals.pl;
  const base = isToday ? totals.previousValue : totals.invested;
  const plPercentage = base
    ? Number(((profitLoss / base) * 100).toFixed(2))
    : 0.0;

  const cashBalanceText = singlePortfolio
    ? `₹${asINR(Number(totalCashBalance))}`
    : formatCurrency(totalCashBalance, "INR");

  return (
    <div>
      <div className="relative">
        <Card className="rounded-none border-0 border-b px-2 pt-0 pb-2 shadow-none">
          {singlePortfolio && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="p-0 w-6 h-6 flex items-center justify-center text-xs absolute top-2 right-2"
                >
                  <EllipsisVertical size={14} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => setEditPortfolioDialogOpen(true)}
                >
                  Edit Portfolio
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setDeletePortfolioDialogOpen(true)}
                >
                  Delete Portfolio
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <CardContent className="flex flex-col items-stretch gap-2 p-0 sm:gap-3 lg:flex-row lg:items-center lg:gap-4">
            <div
              className={cn(
                "flex min-w-0 flex-col gap-1.5 sm:gap-2",
                singlePortfolio && "pr-8 lg:pr-0",
              )}
            >
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                <h2 className="max-w-full truncate text-base font-semibold md:text-lg">
                  {singlePortfolio ? singlePortfolio.name : "All Portfolios"}
                </h2>
                <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5 lg:ml-0 lg:justify-start">
                  {isConsolidated ? (
                    <>
                      <Badge
                        variant="outline"
                        className="text-xs flex items-center gap-1"
                      >
                        <Briefcase size={12} /> {portfolioList.length}{" "}
                        Portfolios
                      </Badge>
                      <Badge
                        variant="outline"
                        className="text-xs flex items-center gap-1"
                      >
                        <Box size={12} /> {totalHoldings} Stocks
                      </Badge>
                    </>
                  ) : (
                    <>
                      <Badge
                        variant="outline"
                        className="text-xs flex items-center gap-1"
                      >
                        <Box size={12} /> {totalHoldings} Stocks
                      </Badge>
                      <Badge
                        variant="outline"
                        className="text-xs flex items-center gap-1"
                      >
                        <Calendar size={12} /> T+
                        {singlePortfolio?.strategy?.rebalanceInterval}
                      </Badge>
                    </>
                  )}
                </div>
              </div>
              <div className="hidden flex-wrap items-center gap-x-1 gap-y-0.5 text-xs text-muted-foreground lg:flex">
                {isConsolidated ? (
                  <>
                    <span>Consolidated Holdings</span>
                    <span aria-hidden="true" className="hidden sm:inline">
                      |
                    </span>
                    <span className="break-words">
                      Cash Balance: {cashBalanceText}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="break-words">
                      {singlePortfolio?.universe?.name} | Cash Balance:{" "}
                      {cashBalanceText}
                    </span>
                  </>
                )}
              </div>
            </div>
            <div
              className={cn(
                "grid w-full grid-cols-2 items-start gap-1 sm:gap-3 lg:w-auto lg:flex-1 lg:gap-5 xl:grid-cols-3",
                singlePortfolio && "lg:pr-8",
              )}
            >
              <div className="hidden xl:block">
                <StatBlock
                  title="Investment"
                  value={`₹${asINR(Math.round(totalInvestment))}`}
                />
              </div>
              <StatBlock
                title="Value"
                value={`₹${asINR(Math.round(totalValue))}`}
              />
              <StatBlock
                title={isToday ? "Today" : "P&L"}
                value={`₹${asINR(Math.round(profitLoss))}`}
                percentage={plPercentage}
                color={
                  plPercentage > 0
                    ? "green"
                    : plPercentage < 0
                      ? "red"
                      : "default"
                }
              />
            </div>
          </CardContent>
        </Card>
      </div>
      {singlePortfolio && (
        <>
          <Dialog
            open={deletePortfolioDialogOpen}
            onOpenChange={setDeletePortfolioDialogOpen}
          >
            <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
              <DialogHeader>
                <DialogTitle>Are you sure?</DialogTitle>
              </DialogHeader>
              <DeletePortfolioForm
                portfolio={singlePortfolio}
                onSuccess={() => setDeletePortfolioDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
          <Dialog
            open={editPortfolioDialogOpen}
            onOpenChange={setEditPortfolioDialogOpen}
          >
            <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
              <DialogHeader>
                <DialogTitle>Edit Portfolio</DialogTitle>
              </DialogHeader>
              <EditPortfolioForm
                portfolio={singlePortfolio}
                onSuccess={() => setEditPortfolioDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}

function StatBlock({
  title,
  value,
  percentage,
  color,
}: {
  title: string;
  value: string;
  percentage?: number;
  color?: "green" | "red" | "default";
}) {
  const colorClass =
    color === "green" ? "text-profit" : color === "red" ? "text-loss" : "";
  const titleColorClass =
    color === "green"
      ? "lg:text-profit"
      : color === "red"
        ? "lg:text-loss"
        : "";

  return (
    <div className="flex min-w-0 flex-row flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 overflow-hidden px-0.5 py-0.5 text-center sm:gap-x-2 lg:flex-col lg:flex-nowrap lg:gap-x-0 lg:gap-y-1">
      <Label
        className={`max-w-full truncate p-0 text-xs text-muted-foreground min-[380px]:text-sm sm:text-base lg:text-xs ${titleColorClass}`}
      >
        <span className="truncate">
          {title}
          {percentage !== undefined && (
            <span className={`ml-1 hidden font-bold lg:inline ${colorClass}`}>
              {`\u00A0\u00A0${percentage > 0 ? `+${percentage}%` : `${percentage}%`}`}
            </span>
          )}
        </span>
      </Label>
      <span
        className={`max-w-full text-xs font-bold tabular-nums min-[380px]:text-sm sm:text-base lg:text-2xl ${colorClass}`}
      >
        <span className="whitespace-nowrap">{value}</span>
        {percentage !== undefined && (
          <span className="ml-1 hidden whitespace-nowrap text-[9px] font-bold min-[380px]:text-[10px] sm:inline sm:text-xs lg:hidden">
            {`\u00A0\u00A0${percentage > 0 ? `+${percentage}%` : `${percentage}%`}`}
          </span>
        )}
      </span>
    </div>
  );
}

const DeletePortfolioForm = dynamic(
  () =>
    import("@/components/dashboard/portfolio-delete-form").then(
      (mod) => mod.DeletePortfolioForm,
    ),
  { ssr: false },
);

const EditPortfolioForm = dynamic(
  () =>
    import("@/components/dashboard/portfolio-edit-form").then(
      (mod) => mod.EditPortfolioForm,
    ),
  { ssr: false },
);
