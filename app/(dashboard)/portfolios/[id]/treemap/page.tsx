import { notFound, redirect } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";
import HoldingsTreeMap from "@/components/dashboard/holdings-treemap";
import PortfolioCard from "@/components/dashboard/portfolio-card";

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

  return (
    <div className="h-full px-4 flex flex-col gap-2 pb-4 md:pb-2">
      <PortfolioCard portfolio={portfolio} />
      <HoldingsTreeMap securities={portfolio.holdings || []} />
    </div>
  );
}
