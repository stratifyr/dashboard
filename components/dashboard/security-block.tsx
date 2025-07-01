import {Badge} from "@/components/ui/badge";
import {Box, XIcon} from "lucide-react";
import * as React from "react";
import {Portfolio} from "@/lib/types/portfolio";
import {Label} from "@/components/ui/label";

type SecurityBlockProps = {
  portfolio?: Portfolio
  zRank?: number,
  symbol: string,
  name: string,
  ltp: number,
  prevClose: number,
  qty?: number,
  averagePrice?: number
}

export function SecurityBlock({
                                portfolio,
                                zRank,
                                symbol,
                                name,
                                ltp,
                                prevClose,
                                qty,
                                averagePrice,
                                variant = "default"
}: SecurityBlockProps & { variant?: "default" | "compact" }): JSX.Element {
  return (
    <div className={variant=="compact" ? "flex flex-row justify-between items-center w-full": "flex flex-row justify-between items-center pr-7"}>
      <div className="flex flex-col gap-1">
        <div className="flex flex-row gap-2 items-center">
          {portfolio && zRank && (
            <Badge
              variant="outline"
              className={
                zRank <= Math.floor(portfolio.universe.noOfSecurities / 5) ?
                  (zRank <= portfolio.noOfHoldings ?
                    "rounded-full w-[30px] font-semibold bg-green-50 text-green-700" :
                    "rounded-full w-[30px] font-semibold bg-yellow-50 text-yellow-700") :
                  "rounded-full w-[30px] font-semibold bg-red-50 text-red-700"
              }
            >
              {zRank}
            </Badge>
          )}
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3">
              <span className={variant=="compact" ? "": "text-lg font-semibold"}>{symbol}</span>
              {qty != undefined && qty > 0 && averagePrice && (
              <Badge className="text-xs" variant="outline">
                <Box/>
                {qty}
                <XIcon/>
                {new Intl.NumberFormat('en-IN', {
                  style: 'currency',
                  currency: 'INR',
                }).format(
                  Number(averagePrice)
                )}
              </Badge>
              )}
            </div>
        </div>
        <span className={variant=="compact" ? "text-muted-foreground text-xs": "text-muted-foreground hidden sm:block"}>{name}</span>
      </div>
      <LTPBlock ltp={ltp} prevClose={prevClose}/>
    </div>
  )
}

function LTPBlock({ltp, prevClose}: {ltp: number, prevClose: number}): JSX.Element {
  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(ltp);

  let percentChange = 0;
  if (prevClose) {
    percentChange = ((ltp - prevClose) / prevClose) * 100;
  }

  const formattedChange = prevClose > 0 ? `${percentChange >= 0 ? "+" : ""}${percentChange.toFixed(2)}%` : "N/A"

  return (
    <div className="flex flex-col gap-2 pt-1 text-right">
      <Label className={percentChange >= 0 ? "text-green-700" : "text-red-700"}>
        {formattedPrice}
      </Label>
      <span className={percentChange >= 0 ? "text-green-700 text-xs" : "text-red-700 text-xs"}>
        {formattedChange}
      </span>
    </div>
  )
}
