"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {Portfolio} from "@/lib/types/portfolio";
import {Label} from "@/components/ui/label";
import {Box, Droplet, EllipsisVertical, Gauge, Globe, RotateCw, TrendingUp, TrendingUpDown} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import * as React from "react";
import {Button} from "@/components/ui/button";
import {asINR, formattedDuration} from "@/lib/utils";
import {Accordion, AccordionContent, AccordionItem, AccordionTrigger} from "@/components/ui/accordion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {useState} from "react";
import {Dialog, DialogContent, DialogTitle} from "@/components/ui/dialog";
import {DialogHeader} from "next/dist/client/components/react-dev-overlay/ui/components/dialog";
import {AddFundsForm} from "@/components/dashboard/add-funds-form";
import {WithdrawFundsForm} from "@/components/dashboard/withdraw-funds-form";
import {DeletePortfolioForm} from "@/components/dashboard/delete-portfolio-form";

export default function PortfolioCard({ portfolio }: { portfolio: Portfolio }) {
  const [addFundsDialogOpen, setAddFundsDialogOpen] = useState(false);
  const [withdrawFundsDialogOpen, setWithdrawFundsDialogOpen] = useState(false);
  const [deletePortfolioDialogOpen, setDeletePortfolioDialogOpen] = useState(false);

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
              <DropdownMenuItem onClick={()=>setAddFundsDialogOpen(true)}>
                Add Funds
              </DropdownMenuItem>
              <DropdownMenuItem onClick={()=>setWithdrawFundsDialogOpen(true)}>
                Withdraw Funds
              </DropdownMenuItem>
              <DropdownMenuSeparator/>
              <DropdownMenuItem variant="destructive" onClick={()=>setDeletePortfolioDialogOpen(true)}>
                Delete Portfolio
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <CardContent className="p-0 flex flex-col lg:flex-row items-start gap-3">
            <InfoBlock portfolio={portfolio} />
            <div className="flex flex-row sm:flex-row gap-2 md:gap-5 w-full justify-center">
              <div className="hidden md:block">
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
          <AddFundsForm portfolio={portfolio} onSuccess={()=>setAddFundsDialogOpen(false)}/>
        </DialogContent>
      </Dialog>
      <Dialog open={withdrawFundsDialogOpen} onOpenChange={setWithdrawFundsDialogOpen}>
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>Withdraw Funds</DialogTitle>
          </DialogHeader>
          <WithdrawFundsForm portfolio={portfolio} onSuccess={()=>setWithdrawFundsDialogOpen(false)}/>
        </DialogContent>
      </Dialog>
      <Dialog open={deletePortfolioDialogOpen} onOpenChange={setDeletePortfolioDialogOpen}>
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
          </DialogHeader>
          <DeletePortfolioForm portfolio={portfolio} onSuccess={()=>setDeletePortfolioDialogOpen(false)}/>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function InfoBlock({ portfolio }: { portfolio: Portfolio }): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <h2 className="text-base md:text-lg font-semibold truncate">{portfolio.name}</h2>
        <Badge variant="outline" className="text-xs flex items-center gap-1">
          <Box size={12} /> {portfolio.noOfHoldings} Stocks
        </Badge>
        <Badge variant="outline" className="text-xs flex items-center gap-1">
          <RotateCw size={12} /> {portfolio.rebalanceInterval}
        </Badge>
      </div>
      <div className="text-xs text-muted-foreground flex flex-row gap-5">
        <div className="flex items-center gap-2">
          <Label className="whitespace-nowrap overflow-hidden text-ellipsis">
            {portfolio.universe.name} | {portfolio.strategy.name} | {formattedDuration(portfolio.createdAt)}
          </Label>
        </div>
      </div>
    </div>
  );
}

function StatBlock({
                     title,
                     value,
                     percentage,
                     color,
                     details,
                   }: {
  title: string;
  value: string;
  percentage?: number;
  color?: "green" | "red" | "default";
  details: {
    label: string;
    value?: string;
    percentage?: number;
    color?: "green" | "red" | "default";
  }[];
}): JSX.Element {

  const colorClass = color === "green" ? "text-green-700" : color === "red" ? "text-red-700" : "";

  return (
    <div className="p-0">
      {/* Hidden Accordion for small screens */}
      <div className="block sm:hidden">
        <div className="min-w-[50px] max-w-[275px] flex flex-col items-center text-center p-1 overflow-hidden">
          <Label className="text-xs text-muted-foreground p-0 truncate">{title}</Label>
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

      {/* Accordion for larger screens */}
      <Accordion type="single" collapsible className="hidden sm:block p-0">
        <AccordionItem value="item-1" className="flex flex-wrap">
          <AccordionTrigger className="p-0">
            <div className="min-w-[50px] sm:min-w-[150px] max-w-[275px] flex flex-col items-center text-center p-1 overflow-hidden">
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
          </AccordionTrigger>
          <AccordionContent>
            <div className="text-xs text-muted-foreground w-full space-y-1 flex flex-col flex p-1">
              {details.map((detail, idx) => {
                const colorClass =
                  detail.color === "green"
                    ? "text-green-700"
                    : detail.color === "red"
                      ? "text-red-700"
                      : "";

                return (
                  <div
                    key={idx}
                    className="flex justify-between items-center w-full"
                  >
                <span className="text-left whitespace-nowrap pr-2">
                  {detail.label}:
                </span>
                    <div className="flex items-center space-x-1">
                      {detail.value !== undefined && (
                        <span
                          className={`whitespace-nowrap font-semibold text-right ${colorClass}`}
                        >
                      {detail.value}
                    </span>
                      )}
                      {detail.percentage !== undefined && (
                        <span
                          className={`whitespace-nowrap font-semibold text-right ${colorClass}`}
                          style={{ width: "40px", textAlign: "right" }}
                        >
                      {detail.value
                        ? `(${detail.percentage}%)`
                        : `${detail.percentage > 0 ? `+${detail.percentage}%` : `${detail.percentage}%`}`}
                    </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

function InvestmentBlock({ portfolio }: { portfolio: Portfolio }): JSX.Element {
  const totalInvestment = Number(portfolio.holdingsInvestedAmount) + Number(portfolio.cashBalance)
  const netCashFlow = Number(portfolio.cashFlows) + Number(portfolio.initialInvestment)
  const compounded = totalInvestment - netCashFlow
  const netCashFlowPercentage = Math.round(netCashFlow/totalInvestment*100)
  const compoundedPercentage = 100-netCashFlowPercentage

  return (
    <StatBlock
      title="Investment"
      value={`₹${asINR(totalInvestment)}`}
      details={[
        {
          label: "Cash Flows",
          value: `₹${asINR(netCashFlow)}`,
          percentage: netCashFlowPercentage,
        },
        {
          label: "Re-Invested",
          value: `₹${asINR(compounded)}`,
          percentage: compoundedPercentage,
        },
      ]}
    />
  );
}

function ValueBlock({ portfolio }: { portfolio: Portfolio }): JSX.Element {
  const holdingsValue = Number(portfolio.holdingsMarketValue)
  const cash = Number(portfolio.cashBalance)
  const totalValue = holdingsValue + cash
  const holdingsPercentage = Math.round(holdingsValue/totalValue*100)
  const cashPercentage = 100-holdingsPercentage

  return (
    <StatBlock
      title="Present Value"
      value={`₹${asINR(Number(portfolio.holdingsMarketValue) + Number(portfolio.cashBalance))}`}
      details={[
        {
          label: "Holdings",
          value: `₹${asINR(holdingsValue)}`,
          percentage: holdingsPercentage,
        },
        {
          label: "Cash",
          value: `₹${asINR(cash)}`,
          percentage: cashPercentage,
        },
      ]}
    />
  );
}

function PLBlock({ portfolio }: { portfolio: Portfolio }): JSX.Element {
  const profitLoss = Number(portfolio.profitLoss)
  const totalInvested = Number(portfolio.holdingsInvestedAmount) + Number(portfolio.cashBalance)
  const plPercentage = Math.round(profitLoss/totalInvested*100)
  const totalInFlow = Number(portfolio.cashFlows) + Number(portfolio.initialInvestment)
  const abrPercentage = Math.round(profitLoss/totalInFlow*100)

  return (
    <StatBlock
      title="P&L"
      value={`₹${asINR(Number(profitLoss))}`}
      percentage={plPercentage}
      color={plPercentage > 0 ? "green" : plPercentage < 0 ? "red" : "default"}
      details={[
        {
          label: "ABR",
          percentage: abrPercentage,
          color: abrPercentage > 0 ? "green" : abrPercentage < 0 ? "red" : "default"
        },
        {
          label: "XIRR",
          percentage: plPercentage,
          color: plPercentage > 0 ? "green" : plPercentage < 0 ? "red" : "default"
        },
      ]}
    />
  );
}
