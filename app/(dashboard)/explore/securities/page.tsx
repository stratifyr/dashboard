import {SecuritiesTable} from "@/components/dashboard/securities-table";
import {getSecurities} from "@/lib/api/security";
import {getMetrics} from "@/lib/api/metric";
import {getUser} from "@/lib/api/me";
import {notFound} from "next/navigation";

export default async function Page() {
  const user = await getUser()
  const securities = await getSecurities()
  const metrics = await getMetrics()

  if (!user || !securities || !metrics) {
    notFound()
  }

  return <SecuritiesTable data={securities} metrics={metrics} user={user}/>
}
