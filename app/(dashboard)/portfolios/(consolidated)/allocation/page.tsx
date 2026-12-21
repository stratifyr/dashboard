import { redirect } from "next/navigation";

import { getPortfolios } from "@/lib/api/portfolio";

import AllocationCharts from "@/components/(dashboard)/portfolios/allocation/allocation-charts";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolio Allocation",
  description: "Asset allocation across all your portfolios",
};

export default async function Page() {
  const portfolios = await getPortfolios();

  if (!portfolios || portfolios.length === 0) {
    redirect("/explore/nifty-indices");
  }

  if (portfolios.length === 1) {
    redirect(`/portfolios/${portfolios[0].id}/allocation`);
  }

  const aggregatedSecurities = portfolios.flatMap((p) => p.holdings ?? []);

  return <AllocationCharts securities={aggregatedSecurities} />;
}
