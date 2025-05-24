import {serverFetch} from "@/lib/api/serverFetch";

export type Strategy = {
  id: number
  userId: number
  name: string
  createdAt: string
  updatedAt: string

  strategyMetrics: {
    id: number
    metricId: number
    weight: number
  }[]
}

export async function getStrategies(): Promise<Strategy[]> {
  return await serverFetch("/api/portfolio-service/strategies", {method: "GET"})
}