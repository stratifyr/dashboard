import { serverFetch } from "@/lib/api/utils/serverFetch";

import {
  MarketHoliday,
  MarketHolidayCreate,
  MarketHolidayUpdate,
} from "@/lib/types/market-holidays";

export async function getMarketHolidays(
  exchange: string,
): Promise<MarketHoliday[] | null> {
  return await serverFetch(
    `/api/security-service/market-holidays?exchange=${exchange}&page=1&perPage=1000`,
    { method: "GET" },
  );
}

export async function postMarketHoliday(
  payload: MarketHolidayCreate,
): Promise<MarketHoliday | null> {
  return await serverFetch("/api/security-service/market-holidays", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function patchMarketHoliday(
  id: number,
  payload: MarketHolidayUpdate,
): Promise<MarketHoliday | null> {
  return await serverFetch(`/api/security-service/market-holidays/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function deleteMarketHoliday(id: number): Promise<void | null> {
  return await serverFetch(`/api/security-service/market-holidays/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });
}
