import { Box, XIcon } from "lucide-react";

import type { Security, SecurityHolding } from "@/lib/types/security";
import { formatCurrency } from "@/lib/utils";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

type SecuritiesMoversProps = {
  data: Security[];
  holdings: SecurityHolding[];
};

export function SecuritiesMovers({ data, holdings }: SecuritiesMoversProps) {
  const holdingsBySymbol = new Map(
    holdings.map((holding) => [holding.symbol, holding]),
  );
  const withChange = data
    .map((security) => ({
      security,
      change: getChangePercent(security),
    }))
    .filter(
      (
        item,
      ): item is {
        security: Security;
        change: number;
      } => item.change !== null,
    );

  const winners = withChange
    .filter((item) => item.change > 0)
    .sort((a, b) => b.change - a.change)
    .slice(0, 3)
    .map((item) => item.security);

  const losers = withChange
    .filter((item) => item.change < 0)
    .sort((a, b) => a.change - b.change)
    .slice(0, 3)
    .map((item) => item.security);

  if (!winners.length && !losers.length) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <MoverCard
        securities={winners}
        holdingsBySymbol={holdingsBySymbol}
        emptyLabel="No gainers"
      />
      <MoverCard
        securities={losers}
        holdingsBySymbol={holdingsBySymbol}
        emptyLabel="No losers"
      />
    </div>
  );
}

function getChangePercent(security: Security) {
  const ltp = parseFloat(security.ltp);
  const prevClose = parseFloat(security.previousClose);

  if (!Number.isFinite(ltp) || !Number.isFinite(prevClose) || prevClose <= 0) {
    return null;
  }

  return ((ltp - prevClose) / prevClose) * 100;
}

function MoverCard({
  securities,
  holdingsBySymbol,
  emptyLabel,
}: {
  securities: Security[];
  holdingsBySymbol: Map<string, SecurityHolding>;
  emptyLabel: string;
}) {
  return (
    <Card className="gap-0 rounded-lg py-0 shadow-none">
      <CardContent className="px-4 py-1">
        {securities.length ? (
          <div className="divide-y">
            {securities.map((security) => (
              <MoverRow
                key={security.id}
                security={security}
                holding={holdingsBySymbol.get(security.symbol)}
              />
            ))}
          </div>
        ) : (
          <p className="py-4 text-center text-xs text-muted-foreground">
            {emptyLabel}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function MoverRow({
  security,
  holding,
}: {
  security: Security;
  holding?: SecurityHolding;
}) {
  const ltp = parseFloat(security.ltp);
  const percentChange = getChangePercent(security);
  const colorClass =
    percentChange !== null && percentChange >= 0 ? "text-profit" : "text-loss";

  const formattedPrice = formatCurrency(ltp, security.currency);
  const formattedChange =
    percentChange !== null
      ? `${percentChange >= 0 ? "+" : ""}${percentChange.toFixed(2)}%`
      : "N/A";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-2">
      <div className="flex min-w-0 flex-1 basis-48 flex-row items-center">
        <Avatar className="mr-2">
          <AvatarImage
            src={`/securities/${security.symbol}.svg`}
            alt={security.name}
          />
          <AvatarFallback className="rounded-lg">
            {security.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col gap-2 sm:pl-2">
          <div className="flex flex-row flex-wrap gap-2 items-center text-left">
            <Label>{security.symbol}</Label>
            {holding && (
              <Badge variant="ghost" className="text-left">
                <Box />
                {holding.quantity}
                <XIcon />
                {formatCurrency(holding.averagePrice, holding.currency)}
              </Badge>
            )}
          </div>
          <Label className="text-muted-foreground max-w-[250px] truncate block">
            {security.name}
          </Label>
        </div>
      </div>
      <Badge
        variant={"ghost"}
        className="hidden xl:inline-block w-40 truncate text-left text-xs text-muted-foreground px-1.5"
      >
        {security.industry}
      </Badge>
      <div className="ml-auto flex w-20 shrink-0 flex-col items-end gap-2">
        <Label className={colorClass}>{formattedPrice}</Label>
        <Badge className={colorClass} variant="ghost">
          {formattedChange}
        </Badge>
      </div>
    </div>
  );
}
