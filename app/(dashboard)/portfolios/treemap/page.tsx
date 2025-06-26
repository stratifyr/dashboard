import {getPortfolios} from "@/lib/api/portfolio";
import {notFound} from "next/navigation";
import HoldingsTreeMap from "@/components/dashboard/holdings-treemap";

export default async function Page() {
  const portfolios = await getPortfolios()

  if (portfolios == null) {
    notFound()

    return
  }

  const aggregatedSecurities = portfolios.flatMap(p => p.portfolioSecurities)

  return (
    <HoldingsTreeMap securities={aggregatedSecurities}/>
  );
}