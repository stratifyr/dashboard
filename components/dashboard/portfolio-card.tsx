"use client";

import { useState } from "react";
import { Box, EllipsisVertical, RotateCw, SquarePen } from "lucide-react";

import { asINR } from "@/lib/utils";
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
  DialogHeader,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { AddFundsForm } from "@/components/dashboard/portfolio-add-funds-form";
import { WithdrawFundsForm } from "@/components/dashboard/portfolio-withdraw-funds-form";
import { DeletePortfolioForm } from "@/components/dashboard/portfolio-delete-form";
import { EditCashBalanceForm } from "@/components/dashboard/portfolio-edit-cash-balance-form";
import { Portfolio } from "@/lib/types/portfolio";

type PortfolioCardProps = {
  portfolio: Portfolio;
};

export default function PortfolioCard({ portfolio }: PortfolioCardProps) {
  const [addFundsDialogOpen, setAddFundsDialogOpen] = useState(false);
  const [withdrawFundsDialogOpen, setWithdrawFundsDialogOpen] = useState(false);
  const [deletePortfolioDialogOpen, setDeletePortfolioDialogOpen] =
    useState(false);

  return (
    <div>
      <div className="relative">
        <Card className="p-2 rounded-md">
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
              <DropdownMenuItem onClick={() => setAddFundsDialogOpen(true)}>
                Add Funds
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setWithdrawFundsDialogOpen(true)}
              >
                Withdraw Funds
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setDeletePortfolioDialogOpen(true)}
              >
                Delete Portfolio
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <CardContent className="p-0 flex flex-col lg:flex-row items-start gap-3">
            <InfoBlock portfolio={portfolio} />
            <div className="flex flex-row sm:flex-row gap-2 md:gap-5 w-full justify-center">
              <div className="hidden md:block md:flex md:flex-row md:gap-5">
                <InvestmentBlock portfolio={portfolio} />
              </div>
              <ValueBlock portfolio={portfolio} />
              <PLBlock portfolio={portfolio} />
            </div>
          </CardContent>
        </Card>
      </div>
      <Dialog open={addFundsDialogOpen} onOpenChange={setAddFundsDialogOpen}>
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>Add Funds</DialogTitle>
          </DialogHeader>
          <AddFundsForm
            portfolio={portfolio}
            onSuccess={() => setAddFundsDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        open={withdrawFundsDialogOpen}
        onOpenChange={setWithdrawFundsDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>Withdraw Funds</DialogTitle>
          </DialogHeader>
          <WithdrawFundsForm
            portfolio={portfolio}
            onSuccess={() => setWithdrawFundsDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        open={deletePortfolioDialogOpen}
        onOpenChange={setDeletePortfolioDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
          </DialogHeader>
          <DeletePortfolioForm
            portfolio={portfolio}
            onSuccess={() => setDeletePortfolioDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function InfoBlock({ portfolio }: { portfolio: Portfolio }): JSX.Element {
  const [editCashBalanceDialogOpen, setEditCashBalanceDialogOpen] =
    useState(false);

  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base md:text-lg font-semibold truncate">
            {portfolio.name}
          </h2>
          <Badge variant="outline" className="text-xs flex items-center gap-1">
            <Box size={12} /> {portfolio.noOfHoldings} Stocks
          </Badge>
          <Badge variant="outline" className="text-xs flex items-center gap-1">
            <RotateCw size={12} /> {portfolio.rebalanceInterval}
          </Badge>
        </div>
        <div className="text-xs text-muted-foreground flex flex-row gap-5">
          <div className="flex items-center gap-1">
            <Label className="whitespace-nowrap overflow-hidden text-ellipsis">
              {portfolio.universe.name} | Cash Balance: ₹
              {asINR(Number(portfolio.cashBalance))}
            </Label>
            <Button
              variant="ghost"
              onClick={() => {
                setEditCashBalanceDialogOpen(true);
              }}
              className="w-4 h-4 text-muted-foreground"
            >
              <SquarePen />
            </Button>
          </div>
        </div>
      </div>
      <Dialog
        open={editCashBalanceDialogOpen}
        onOpenChange={setEditCashBalanceDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>Edit Cash Balance</DialogTitle>
          </DialogHeader>
          <EditCashBalanceForm
            portfolio={portfolio}
            onSuccess={() => setEditCashBalanceDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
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
}): JSX.Element {
  const colorClass =
    color === "green"
      ? "text-green-700"
      : color === "red"
        ? "text-red-700"
        : "";

  return (
    <div className="p-0">
      <div>
        <div className="min-w-[50px] sm:min-w-[200px] max-w-[275px] flex flex-col items-center text-center p-1 overflow-hidden">
          <Label className="text-xs text-muted-foreground p-0 truncate">
            {title}
          </Label>
          <span
            className={`text-lg sm:text-2xl font-bold ${colorClass} whitespace-nowrap`}
          >
            {value}
            {percentage !== undefined &&
              (percentage > 0 ? (
                <span className="text-sm sm:text-lg font-bold whitespace-nowrap">
                  (+{percentage}%)
                </span>
              ) : (
                <span className="text-sm sm:text-lg font-bold whitespace-nowrap">
                  ({percentage}%)
                </span>
              ))}
          </span>
        </div>
      </div>
    </div>
  );
}

function InvestmentBlock({ portfolio }: { portfolio: Portfolio }): JSX.Element {
  return (
    <StatBlock
      title="Investment"
      value={`₹${asINR(Math.round(Number(portfolio.holdingsInvestedAmount)))}`}
    />
  );
}

function ValueBlock({ portfolio }: { portfolio: Portfolio }): JSX.Element {
  return (
    <StatBlock
      title="Present Value"
      value={`₹${asINR(Math.round(Number(portfolio.holdingsMarketValue)))}`}
    />
  );
}

function PLBlock({ portfolio }: { portfolio: Portfolio }): JSX.Element {
  const profitLoss = Number(portfolio.profitLoss);
  const totalInvested = Number(portfolio.holdingsInvestedAmount);
  const plPercentage = totalInvested
    ? Number(((profitLoss / totalInvested) * 100).toFixed(2))
    : 0.0;

  return (
    <StatBlock
      title="P&L"
      value={`₹${asINR(Math.round(Number(profitLoss)))}`}
      percentage={plPercentage}
      color={plPercentage > 0 ? "green" : plPercentage < 0 ? "red" : "default"}
    />
  );
}
