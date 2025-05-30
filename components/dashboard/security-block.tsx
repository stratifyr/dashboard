import {Badge} from "@/components/ui/badge";
import {Box, XIcon} from "lucide-react";
import * as React from "react";
import {Portfolio, PortfolioSecurity} from "@/lib/types/portfolio";
import {Label} from "@/components/ui/label";

type SecurityBlockProps = {
  portfolio: Portfolio
  portfolioSecurity: PortfolioSecurity
}

export function SecurityBlock({portfolio, portfolioSecurity}: SecurityBlockProps): JSX.Element {
  return (
    <div className="flex flex-row justify-between items-center pr-7">
      <div className="flex flex-col gap-1">
        <div className="flex flex-row gap-2 items-center">
          <Badge
            variant="outline"
            className={portfolioSecurity.zRank<=(portfolio.noOfHoldings) ?
              "rounded-full font-semibold bg-green-50 text-green-700" :
              "rounded-full font-semibold bg-red-50 text-red-700"
            }
          >
            {portfolioSecurity.zRank}
          </Badge>
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3">
            <span className="text-lg font-semibold">{portfolioSecurity.symbol}</span>
            <Badge className="text-xs" variant="outline">
              <Box/>
              {portfolioSecurity.quantity}
              <XIcon/>
              {new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
              }).format(
                Number(portfolioSecurity.averagePrice)
              )}
            </Badge>
          </div>
        </div>
        <span className="text-muted-foreground hidden sm:block">{portfolioSecurity.name}</span>
      </div>
      <LTPBlock portfolioSecurity={portfolioSecurity}/>
    </div>
  )
}

function LTPBlock({portfolioSecurity}: {portfolioSecurity: PortfolioSecurity}): JSX.Element {
  const ltp = parseFloat(portfolioSecurity.ltp);
  const open = parseFloat(portfolioSecurity.marketData.open);

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(ltp);

  let percentChange = 0;
  if (open) {
    percentChange = ((ltp - open) / open) * 100;
  }

  const formattedChange = open > 0 ? `${percentChange >= 0 ? "+" : ""}${percentChange.toFixed(2)}%` : "N/A"

  return (
    <div className="flex flex-col gap-2 text-lg pt-1">
      <Label className={percentChange >= 0 ? "text-green-700" : "text-red-700"}>
        {formattedPrice}
      </Label>
      <Badge className={percentChange >= 0 ? "text-green-700" : "text-red-700"} variant="outline">
        {formattedChange}
      </Badge>
    </div>
  )
}
