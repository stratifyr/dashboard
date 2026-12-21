import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getIndices } from "@/lib/api";
import { getUser } from "@/lib/api/me";
import { getMetrics } from "@/lib/api/metric";
import { getPortfolios } from "@/lib/api/portfolio";
import { getSecurities } from "@/lib/api/security";

import { SecuritiesTable } from "@/components/(dashboard)/explore/securities/securities-table";

export const metadata: Metadata = {
  title: "Securities",
  description: "Explore securities across indices",
};

export default async function Page() {
  const user = await getUser();
  const securities = await getSecurities();
  const metrics = await getMetrics();
  const portfolios = await getPortfolios();

  if (!user || !securities || !metrics) {
    notFound();
  }

  const indices = await getIndices();

  const holdingsBySymbol = new Map<
    string,
    {
      symbol: string;
      quantity: number;
      averagePrice: number;
      currency: "INR" | "USD";
    }
  >();

  for (const portfolio of portfolios ?? []) {
    for (const holding of portfolio.holdings ?? []) {
      const quantity = Number(holding.quantity) || 0;
      const averagePrice = Number(holding.averagePrice) || 0;
      const existing = holdingsBySymbol.get(holding.symbol);

      if (!existing) {
        holdingsBySymbol.set(holding.symbol, {
          symbol: holding.symbol,
          quantity,
          averagePrice,
          currency: holding.currency,
        });
        continue;
      }

      const totalQuantity = existing.quantity + quantity;
      existing.averagePrice =
        totalQuantity > 0
          ? (existing.averagePrice * existing.quantity +
              averagePrice * quantity) /
            totalQuantity
          : 0;
      existing.quantity = totalQuantity;
    }
  }

  return (
    <SecuritiesTable
      data={securities}
      metrics={metrics}
      holdings={Array.from(holdingsBySymbol.values())}
      indices={indices ?? []}
    />
  );
}
