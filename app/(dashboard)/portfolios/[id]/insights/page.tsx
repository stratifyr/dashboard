import {getPortfolioByID} from "@/lib/api/portfolio";
import {getMetrics} from "@/lib/api/metric";
import {notFound} from "next/navigation";
import {Portfolio} from "@/lib/types/portfolio";
import {SectorAllocationChart} from "@/components/dashboard/sector-allocation-chart";
import {HoldingsAllocationChart} from "@/components/dashboard/holding-allocation-chart";
import {HoldingPLChart} from "@/components/dashboard/holding-pl-chart";
import HoldingsTreeMap from "@/components/dashboard/holdings-treemap";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const {id} = await params

  const portfolio = await getPortfolioByID(Number(id))

  if (portfolio == null) {
    notFound()

    return
  }

  return (
    <HoldingsTreeMap securities={portfolio.portfolioSecurities}/>
  );
}