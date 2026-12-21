import { Suspense } from "react";

import { notFound } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";

import PortfolioSummaryCard from "@/components/(dashboard)/portfolios/portfolio-summary-card";
import { PortfolioSummaryCardSkeleton } from "@/components/(dashboard)/portfolios/portfolio-summary-card.skeleton";
import PortfolioSummaryProvider from "@/components/(dashboard)/portfolios/portfolio-summary-provider";

type PortfolioSummaryLayoutProps = Readonly<{
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}>;

export default async function PortfolioSummaryLayout({
  children,
  params,
}: PortfolioSummaryLayoutProps) {
  const { id } = await params;

  return (
    <PortfolioSummaryProvider>
      <div className="flex h-[calc(100dvh-3rem-max(0.75rem,env(safe-area-inset-bottom)))] min-h-0 flex-col gap-2 md:h-[calc(100dvh-3rem-0.5rem)]">
        <Suspense fallback={<PortfolioSummaryCardSkeleton single />}>
          <PortfolioSummaryHeader id={id} />
        </Suspense>
        {children}
      </div>
    </PortfolioSummaryProvider>
  );
}

async function PortfolioSummaryHeader({ id }: Readonly<{ id: string }>) {
  const portfolio = await getPortfolioByID(Number(id));

  if (!portfolio) {
    notFound();
  }

  return <PortfolioSummaryCard portfolio={portfolio} />;
}
