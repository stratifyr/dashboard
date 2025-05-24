import {serverFetch} from "@/lib/api/utils/serverFetch";
import {Strategy, StrategyCreate} from "@/lib/types/strategy";

export async function getStrategies(): Promise<Strategy[]> {
  return await serverFetch("/api/portfolio-service/strategies", {method: "GET"})
}

export async function postStrategy(payload: StrategyCreate): Promise<Strategy> {
  return await serverFetch("/api/portfolio-service/strategies", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  })
}