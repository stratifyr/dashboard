import { notFound } from "next/navigation";

import { getPortfolioUniverse } from "@/lib/api/portfolio-universe";
import { getPortfolioByID } from "@/lib/api/portfolio";
import PortfolioCard from "@/components/dashboard/portfolio-card";
import { HoldingsTable } from "@/components/dashboard/holdings-table";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [portfolio, portfolioUniverse] = await Promise.all([
    getPortfolioByID(Number(id)),
    getPortfolioUniverse(Number(id)),
  ]);

  if (portfolio == null || portfolioUniverse == null) {
    notFound();
  }

  return (
    <div className="h-full px-4 lg:px-6 flex flex-col gap-2 h-full">
      <PortfolioCard portfolio={portfolio} />
      <HoldingsTable portfolio={portfolio} universe={portfolioUniverse} />
    </div>
  );
}
