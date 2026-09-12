import { notFound } from "next/navigation";

import { getMetrics } from "@/lib/api/metric";
import { MetricsTable } from "@/components/dashboard/metrics-table";

export default async function Page() {
  const metrics = await getMetrics();

  if (!metrics) {
    notFound();
  }

  return <MetricsTable data={metrics} />;
}
