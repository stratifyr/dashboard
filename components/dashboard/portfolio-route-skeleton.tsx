"use client";

import { usePathname } from "next/navigation";

import { AllocationChartsSkeleton } from "@/components/dashboard/allocation-charts.skeleton";
import { HoldingsTableSkeleton } from "@/components/dashboard/holdings-table.skeleton";
import { HoldingsTreeMapSkeleton } from "@/components/dashboard/holdings-treemap.skeleton";
import { PortfolioSummaryCardSkeleton } from "@/components/dashboard/portfolio-summary-card.skeleton";

export default function PortfolioRouteSkeleton({
  single = false,
}: {
  single?: boolean;
}) {
  const pathname = usePathname();

  const content = pathname?.endsWith("/holdings") ? (
    <HoldingsTableSkeleton />
  ) : pathname?.endsWith("/allocation") ? (
    <AllocationChartsSkeleton />
  ) : (
    <HoldingsTreeMapSkeleton />
  );

  return (
    <>
      <PortfolioSummaryCardSkeleton single={single} />
      {content}
    </>
  );
}
