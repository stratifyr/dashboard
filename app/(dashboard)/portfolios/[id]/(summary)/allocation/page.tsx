import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";

import AllocationCharts from "@/components/(dashboard)/portfolios/allocation/allocation-charts";

export const metadata: Metadata = {
  title: "Allocation",
  description: "Asset allocation for this portfolio",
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

  const canShowAllocationPage = portfolio.invested > 0;

  if (!canShowAllocationPage) {
    redirect(`/portfolios/${id}/holdings`);
  }

  return <AllocationCharts securities={portfolio.holdings || []} />;
}
