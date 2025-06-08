import {getPortfolioByID} from "@/lib/api/portfolio";
import {HoldingsTable} from "@/components/dashboard/holdings-table";
import PortfolioCard from "@/components/dashboard/portfolio-card";
import {notFound} from "next/navigation";
import {getPortfolioUniverse} from "@/lib/api/portfolio-universe";
import {UniverseTable} from "@/components/dashboard/universe-table";
import UniverseCard from "@/components/dashboard/universe-card";
import {getSecurities} from "@/lib/api/security";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const {id} = await params

  const [portfolio, portfolioUniverse, securities] = await Promise.all([
    getPortfolioByID(Number(id)),
    getPortfolioUniverse(Number(id)),
    getSecurities(),
  ])

  if (portfolio == null || portfolioUniverse == null || securities == null) {
    notFound()
  }

  return (
    <div className="h-full px-4 lg:px-6 flex flex-col gap-2 h-full">
      <UniverseCard portfolio={portfolio} universe={portfolioUniverse} />
      <UniverseTable portfolio={portfolio} universe={portfolioUniverse} securities={securities}/>
    </div>
  )
}