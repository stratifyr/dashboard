import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";

import { HoldingsConsolidatedTable } from "@/components/(dashboard)/portfolios/holdings/holdings-consolidated-table";

export const metadata: Metadata = {
  title: "Portfolio Holdings",
  description: "Holdings across all your portfolios",
};

export default async function Page() {
  const portfolios = await getPortfolios();

  if (!portfolios || portfolios.length === 0) {
    redirect("/explore/nifty-indices");
  }

  if (portfolios.length === 1) {
    redirect(`/portfolios/${portfolios[0].id}/holdings`);
  }

  const aggregatedSecurities = portfolios.flatMap((p) => p.holdings ?? []);

  return (
    <HoldingsConsolidatedTable
      portfolios={portfolios}
      securities={aggregatedSecurities}
    />
  );
}
