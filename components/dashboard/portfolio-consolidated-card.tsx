import { Box, Briefcase } from "lucide-react";

import { asINR, formatCurrency } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Portfolio } from "@/lib/types/portfolio";

type PortfolioConsolidatedCardProps = {
  portfolios: Portfolio[];
};

export default function PortfoliosConsolidatedCard({
  portfolios,
}: PortfolioConsolidatedCardProps) {
  return (
    <div>
      <div className="relative">
        <Card className="p-2 rounded-none border-0 border-b shadow-none">
          <CardContent className="p-0 flex flex-col lg:flex-row items-start gap-3">
            <InfoBlock portfolios={portfolios} />
            <div className="flex flex-row sm:flex-row gap-2 md:gap-5 w-full justify-center">
              <div className="hidden md:flex md:flex-row md:gap-5">
                <InvestmentBlock portfolios={portfolios} />
              </div>
              <div className="md:hidden">
                <InvestmentBlock portfolios={portfolios} />
              </div>
              <ValueBlock portfolios={portfolios} />
              <PLBlock portfolios={portfolios} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function InfoBlock({ portfolios }: { portfolios: Portfolio[] }) {
  const totalHoldings = portfolios.reduce(
    (sum, p) => sum + (p.strategy?.noOfHoldings ?? 0),
    0,
  );

  const totalCashBalance = portfolios.reduce(
    (sum, p) => sum + (p.cashBalance ?? 0),
    0,
  );

  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base md:text-lg font-semibold truncate">
            All Portfolios
          </h2>
          <Badge variant="outline" className="text-xs flex items-center gap-1">
            <Briefcase size={12} /> {portfolios.length} Portfolios
          </Badge>
          <Badge variant="outline" className="text-xs flex items-center gap-1">
            <Box size={12} /> {totalHoldings} Stocks
          </Badge>
        </div>
        <div className="text-xs text-muted-foreground flex flex-row gap-5">
          <div className="flex items-center gap-1">
            <Label className="whitespace-nowrap overflow-hidden text-ellipsis">
              Consolidated Holdings | Cash Balance:{" "}
              {formatCurrency(totalCashBalance, "INR")}
            </Label>
          </div>
        </div>
      </div>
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
}) {
  const colorClass =
    color === "green" ? "text-profit" : color === "red" ? "text-loss" : "";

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

function InvestmentBlock({ portfolios }: { portfolios: Portfolio[] }) {
  const totalInvestment = portfolios.reduce((sum, p) => sum + p.invested, 0);

  return (
    <StatBlock
      title="Investment"
      value={`₹${asINR(Math.round(totalInvestment))}`}
    />
  );
}

function ValueBlock({ portfolios }: { portfolios: Portfolio[] }) {
  const totalValue = portfolios.reduce((sum, p) => sum + p.marketValue, 0);

  return (
    <StatBlock
      title="Present Value"
      value={`₹${asINR(Math.round(totalValue))}`}
    />
  );
}

function PLBlock({ portfolios }: { portfolios: Portfolio[] }) {
  const profitLoss = portfolios.reduce((sum, p) => sum + p.pl, 0);
  const totalInvested = portfolios.reduce((sum, p) => sum + p.invested, 0);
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
