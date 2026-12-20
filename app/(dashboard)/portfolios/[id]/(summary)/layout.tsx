import { Suspense } from "react";
import { notFound } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";
import PortfolioSummaryProvider from "@/components/dashboard/portfolio-summary-provider";
import PortfolioRouteSkeleton from "@/components/dashboard/portfolio-route-skeleton";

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
    <Suspense fallback={<PortfolioRouteSkeleton single />}>
      <PortfolioSummaryLayoutContent id={id}>
        {children}
      </PortfolioSummaryLayoutContent>
    </Suspense>
  );
}

async function PortfolioSummaryLayoutContent({
  id,
  children,
}: Readonly<{ id: string; children: React.ReactNode }>) {
  const portfolio = await getPortfolioByID(Number(id));

  if (!portfolio) {
    notFound();
  }

  return (
    <PortfolioSummaryProvider portfolio={portfolio}>
      {children}
    </PortfolioSummaryProvider>
  );
}
