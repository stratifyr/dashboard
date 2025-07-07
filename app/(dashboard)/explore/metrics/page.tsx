import { notFound } from "next/navigation";

import { getMetrics } from "@/lib/api/metric";
import { getUser } from "@/lib/api/me";
import { MetricsTable } from "@/components/dashboard/metrics-table";

export default async function Page() {
  const user = await getUser();
  const metrics = await getMetrics();

  if (!user || !metrics) {
    notFound();
  }

  return <MetricsTable user={user} data={metrics} />;
}
