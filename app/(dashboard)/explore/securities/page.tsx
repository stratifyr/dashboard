import { notFound } from "next/navigation";

import { getSecurities } from "@/lib/api/security";
import { getMetrics } from "@/lib/api/metric";
import { getUser } from "@/lib/api/me";
import { SecuritiesTable } from "@/components/dashboard/securities-table";

export default async function Page() {
  const user = await getUser();
  const securities = await getSecurities();
  const metrics = await getMetrics();

  if (!user || !securities || !metrics) {
    notFound();
  }

  return <SecuritiesTable data={securities} metrics={metrics} user={user} />;
}
