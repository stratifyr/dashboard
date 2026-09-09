import { serverFetch } from "@/lib/api/utils/serverFetch";

export async function getMarketDataJobTypes(): Promise<string[] | null> {
  return await serverFetch("/api/security-service/market-data-job-types", {
    method: "GET",
  });
}
