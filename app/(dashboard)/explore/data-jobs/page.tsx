import { notFound } from "next/navigation";

import { getUser } from "@/lib/api/me";
import { getMarketDataJobs } from "@/lib/api/market-data-jobs";

import { MarketDataJobsTable } from "@/components/dashboard/market-data-jobs-table";
import { getMarketDataJobTypes } from "@/lib/api/market-data-job-types";

export default async function Page() {
  const user = await getUser();
  if (!user || user.role !== "ADMIN") {
    notFound();
  }

  const marketDataJobs = await getMarketDataJobs();
  const jobTypes = await getMarketDataJobTypes();

  if (!marketDataJobs || !jobTypes) {
    notFound();
  }

  return <MarketDataJobsTable jobs={jobTypes} data={marketDataJobs} />;
}
