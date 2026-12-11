import { serverFetch } from "@/lib/api/utils/serverFetch";
import { MarketData, Security } from "@/lib/types/security";

export async function getSecurities(): Promise<Security[] | null> {
  return await serverFetch(
    "/api/security-service/securities?page=1&perPage=1000",
    { method: "GET" },
  );
}

export async function getHistoricalData(
  securityId: number,
): Promise<MarketData[] | null> {
  return await serverFetch(
    `/api/security-service/securities/${securityId}/historical-data`,
    { method: "GET" },
  );
}
