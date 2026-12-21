import { Box, XIcon } from "lucide-react";

import { formatCurrency } from "@/lib/utils";

import { RankBadge } from "@/components/(dashboard)/portfolios/rank-badge";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";

type SecurityBlockProps = {
  noOfHoldings?: number;
  universeSize?: number;
  zRank?: number;
  symbol: string;
  name: string;
  ltp: number;
  prevClose: number;
  qty?: number;
  averagePrice?: number;
  currency: "USD" | "INR";
};

export function SecurityBlock({
  noOfHoldings,
  universeSize,
  zRank,
  symbol,
  name,
  ltp,
  prevClose,
  qty,
  averagePrice,
  currency,
  variant = "default",
}: SecurityBlockProps & { variant?: "default" | "compact" }) {
  return (
    <div
      className={
        variant === "compact"
          ? "flex flex-row justify-between items-center w-full"
          : "flex flex-row justify-between items-center pr-7"
      }
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-row gap-2 items-center">
          {noOfHoldings && universeSize && zRank && (
            <RankBadge
              rank={zRank}
              noOfHoldings={noOfHoldings}
              universeLength={universeSize}
            />
          )}
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3">
            <span
              className={variant === "compact" ? "" : "text-lg font-semibold"}
            >
              {symbol}
            </span>
            {qty !== undefined && qty > 0 && averagePrice && (
              <Badge className="text-xs" variant="outline">
                <Box />
                {qty}
                <XIcon />
                {formatCurrency(Number(averagePrice), currency)}
              </Badge>
            )}
          </div>
        </div>
        <span
          className={
            variant === "compact"
              ? "text-muted-foreground text-xs"
              : "text-muted-foreground hidden sm:block"
          }
        >
          {name}
        </span>
      </div>
      <LTPBlock ltp={ltp} prevClose={prevClose} currency={currency} />
    </div>
  );
}

function LTPBlock({
  ltp,
  prevClose,
  currency,
}: {
  ltp: number;
  prevClose: number;
  currency: "USD" | "INR";
}) {
  const formattedPrice = formatCurrency(ltp, currency);

  let percentChange = 0;
  if (prevClose) {
    percentChange = ((ltp - prevClose) / prevClose) * 100;
  }

  const formattedChange =
    prevClose > 0
      ? `${percentChange >= 0 ? "+" : ""}${percentChange.toFixed(2)}%`
      : "N/A";

  return (
    <div className="flex flex-col gap-2 pt-1 text-right">
      <Label className={percentChange >= 0 ? "text-profit" : "text-loss"}>
        {formattedPrice}
      </Label>
      <span
        className={
          percentChange >= 0 ? "text-profit text-xs" : "text-loss text-xs"
        }
      >
        {formattedChange}
      </span>
    </div>
  );
}
