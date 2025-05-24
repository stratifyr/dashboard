import {MetricsTable} from "@/components/dashboard/metrics-table";
import {getMetrics} from "@/lib/api/metric";

export default async function Page() {
  const metrics = await getMetrics()

  return <MetricsTable data={metrics} />
}
