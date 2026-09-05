import { notFound } from "next/navigation";

import { getUser } from "@/lib/api/me";
import { getMarketDataJobs } from "@/lib/api/market-data-jobs";

import { MarketDataJobsTable } from "@/components/dashboard/market-data-jobs-table";

export default async function Page() {
  const user = await getUser();
  if (!user || user.role != "ADMIN") {
    notFound();
  }

  const marketDataJobs = await getMarketDataJobs();
  if (!marketDataJobs) {
    notFound();
  }

  return <MarketDataJobsTable data={marketDataJobs} />;
}
