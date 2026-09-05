import { serverFetch } from "@/lib/api/utils/serverFetch";

import {
  MarketDataJob,
  MarketDataJobCreate,
} from "@/lib/types/market-data-jobs";

export async function getMarketDataJobs(): Promise<MarketDataJob[] | null> {
  return await serverFetch(
    "/api/security-service/market-data-jobs?page=1&perPage=1000",
    { method: "GET" },
  );
}

export async function postMarketDataJob(
  payload: MarketDataJobCreate,
): Promise<MarketDataJob | null> {
  return await serverFetch(`/api/security-service/market-data-jobs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function deleteMarketDataJob(id: number): Promise<void | null> {
  return await serverFetch(`/api/security-service/market-data-jobs/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });
}
