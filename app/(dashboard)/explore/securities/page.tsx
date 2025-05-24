import {SecuritiesTable} from "@/app/(dashboard)/explore/components/SecuritiesTable";
import {getSecurities} from "@/lib/api/security/security";
import {getMetrics} from "@/lib/api/metric/metric";

export default async function Page() {
  const securities = await getSecurities()
  const metrics = await getMetrics()

  return <SecuritiesTable data={securities} metrics={metrics}/>
}
