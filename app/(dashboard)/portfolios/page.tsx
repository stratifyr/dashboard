import {getUniverses} from "@/lib/api/universe/universe";
import {getStrategies} from "@/lib/api/strategy/strategy";
import {PortfolioForm} from "@/app/(dashboard)/portfolios/components/PortfolioForm";

export default async function Page() {
  const universes = await getUniverses()
  const strategies = await getStrategies()

  return <PortfolioForm universes={universes} strategies={strategies}/>
}