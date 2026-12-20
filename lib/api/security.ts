import { cache } from "react";

import { serverFetch } from "@/lib/api/utils/serverFetch";
import { MarketData, Security } from "@/lib/types/security";

export const getSecurities = cache(async (): Promise<Security[] | null> => {
  return await serverFetch("/securities?page=1&perPage=1000", {
    method: "GET",
  });
});

export async function getHistoricalData(
  securityId: number,
): Promise<MarketData[] | null> {
  return await serverFetch(`/securities/${securityId}/historical-data`, {
    method: "GET",
  });
}
