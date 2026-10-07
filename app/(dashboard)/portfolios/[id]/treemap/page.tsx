import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";
import HoldingsTreeMap from "@/components/dashboard/holdings-treemap";
import PortfolioCard from "@/components/dashboard/portfolio-card";
import DashboardLoadingSkeleton from "@/components/dashboard/dashboard-loading-skeleton";
import type { Metadata } from "next";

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

  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <TreemapContent id={id} />
    </Suspense>
  );
}

async function TreemapContent({ id }: { id: string }) {
  const portfolio = await getPortfolioByID(Number(id));

  if (!portfolio) {
    notFound();
  }

  const canShowOverviewPage = portfolio.invested > 0;

  if (!canShowOverviewPage) {
    redirect(`/portfolios/${id}/holdings`);
  }

  return (
    <div className="h-full px-4 flex flex-col gap-2 pb-4 md:pb-2">
      <PortfolioCard portfolio={portfolio} />
      <HoldingsTreeMap securities={portfolio.holdings || []} />
    </div>
  );
}
