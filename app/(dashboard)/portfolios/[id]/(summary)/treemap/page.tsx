import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";

import PortfolioTreemap from "@/components/(dashboard)/portfolios/treemap/portfolio-treemap";

export const metadata: Metadata = {
  title: "Treemap",
  description: "Holdings treemap for this portfolio",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const portfolio = await getPortfolioByID(Number(id));

  if (!portfolio) {
    notFound();
  }

  const canShowOverviewPage = portfolio.invested > 0;

  if (!canShowOverviewPage) {
    redirect(`/portfolios/${id}/holdings`);
  }

  return <PortfolioTreemap portfolio={portfolio} />;
}
