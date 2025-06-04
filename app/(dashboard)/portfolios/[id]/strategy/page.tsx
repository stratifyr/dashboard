import {getPortfolioByID} from "@/lib/api/portfolio";
import {notFound} from "next/navigation";
import {getMetrics} from "@/lib/api/metric";
import StrategyCard from "@/components/dashboard/strategy-card";
import {PortfolioMetricsTable} from "@/components/dashboard/portfolio-metrics-table";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const {id} = await params
  const portfolio = await getPortfolioByID(Number(id))
  const metrics = await getMetrics()

  if (portfolio == null || metrics == null) {
    notFound()
  }

  return (
    <div className="h-full px-4 lg:px-6 flex flex-col gap-2 h-full">
      <StrategyCard portfolio={portfolio} />
      <PortfolioMetricsTable portfolio={portfolio} metrics={metrics}/>
    </div>
  )
}