import { Suspense } from "react";
import { notFound } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";
import PortfolioCard from "@/components/dashboard/portfolio-card";
import { HoldingsTable } from "@/components/dashboard/holdings-table";
import { getUniverseByPortfolioID } from "@/lib/api/universe";
import DashboardLoadingSkeleton from "@/components/dashboard/dashboard-loading-skeleton";
import type { Metadata } from "next";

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

  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <HoldingsContent id={id} />
    </Suspense>
  );
}

async function HoldingsContent({ id }: { id: string }) {
  const [portfolio, universe] = await Promise.all([
    getPortfolioByID(Number(id)),
    getUniverseByPortfolioID(Number(id)),
  ]);

  if (portfolio == null || universe == null) {
    notFound();
  }

  return (
    <div className="h-full px-4 flex flex-col gap-2">
      <PortfolioCard portfolio={portfolio} />
      <HoldingsTable portfolio={portfolio} universe={universe} />
    </div>
  );
}
