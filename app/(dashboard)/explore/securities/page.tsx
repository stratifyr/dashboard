import {SecuritiesTable} from "@/components/dashboard/securities-table";
import {getSecurities} from "@/lib/api/security";
import {getMetrics} from "@/lib/api/metric";

export default async function Page() {
  const securities = await getSecurities()
  const metrics = await getMetrics()

  return <SecuritiesTable data={securities} metrics={metrics}/>
}
