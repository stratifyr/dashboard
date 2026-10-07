import { notFound } from "next/navigation";

import { getMetrics } from "@/lib/api/metric";
import { MetricsTable } from "@/components/dashboard/metrics-table";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Metrics",
  description: "Explore the metrics used to build strategies",
};

export default async function Page() {
  const metrics = await getMetrics();

  if (!metrics) {
    notFound();
  }

  return <MetricsTable data={metrics} />;
}
