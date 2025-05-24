import {serverFetch} from "@/lib/api/serverFetch";

export type Security = {
  id: number
  isin: string
  symbol: string
  industry: string
  name: string
  image: string
  ltp: string
  createdAt: string
  updatedAt: string
  marketData: {
    date: string
    open: string
    close: string
    high: string
    low: string
    volume: number
    metrics: {
      id: number
      name: string
      type: string
      period: number
      value: number
      normalizedValue: number
    }[]
  }
}

export async function getSecurities(): Promise<Security[]> {
  return await serverFetch("/api/security-service/securities?page=1&perPage=1000", {method: "GET"})
}