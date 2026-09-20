import { notFound } from "next/navigation";

import { getPortfolioByID } from "@/lib/api/portfolio";
import PortfolioCard from "@/components/dashboard/portfolio-card";
import BrokerSync from "@/components/dashboard/broker-sync";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const portfolio = await getPortfolioByID(Number(id));

  if (portfolio == null) {
    notFound();

    return;
  }

  return (
    <div className="h-full px-4 flex flex-col gap-2 pb-4 md:pb-2">
      <PortfolioCard portfolio={portfolio} />
      <BrokerSync portfolioId={Number(id)} />
    </div>
  );
}
