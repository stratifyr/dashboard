import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";
import { getUniverseByPortfolioID } from "@/lib/api/universe";

import { HoldingsTable } from "@/components/(dashboard)/portfolios/holdings/holdings-table";

export const metadata: Metadata = {
  title: "Holdings",
  description: "Holdings of this portfolio",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [portfolio, universe] = await Promise.all([
    getPortfolioByID(Number(id)),
    getUniverseByPortfolioID(Number(id)),
  ]);

  if (portfolio == null || universe == null) {
    notFound();
  }

  return <HoldingsTable portfolio={portfolio} universe={universe} />;
}
