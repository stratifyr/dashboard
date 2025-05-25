import {getPortfolioByID} from "@/lib/api/portfolio";
import {HoldingsTable} from "@/components/dashboard/holdings-table";
import PortfolioCard from "@/components/dashboard/portfolio-card";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const {id} = await params
  const portfolio = await getPortfolioByID(Number(id))

  return (
    <div className="h-full px-4 lg:px-6 flex flex-col gap-2 h-full">
      <PortfolioCard portfolio={portfolio} />
      <HoldingsTable portfolio={portfolio} />
    </div>
  )
}