import {serverFetch} from "@/lib/api/serverFetch";

export type Metric = {
  id: number
  name: string
  type: string
  period: number
  indicator: "Trend" | "Momentum" | "Volume" | "Volatility"
}

export async function getMetrics(): Promise<Metric[]> {
  return await serverFetch("/api/security-service/metrics?page=1&perPage=1000", {method: "GET"})
}