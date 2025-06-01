import {getPortfolioByID} from "@/lib/api/portfolio";
import {notFound} from "next/navigation";
import {UpdateStrategyForm} from "@/components/dashboard/strategy-update-form";
import {getMetrics} from "@/lib/api/metric";
import StrategyCard from "@/components/dashboard/strategy-card";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const {id} = await params
  const portfolio = await getPortfolioByID(Number(id))
  const metrics = await getMetrics()

  if (portfolio == null || metrics == null) {
    notFound()
  }

  return (
    <div className="h-full px-4 lg:px-6 flex flex-col gap-6">
      <StrategyCard portfolio={portfolio} />
      <div className="bg-white p-6 w-full max-w-xl mx-auto">
        <UpdateStrategyForm portfolio={portfolio} metrics={metrics} />
      </div>
    </div>
  )
}