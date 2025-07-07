import { serverFetch } from "@/lib/api/utils/serverFetch";
import { Strategy, StrategyCreate, StrategyUpdate } from "@/lib/types/strategy";

export async function getStrategies(): Promise<Strategy[] | null> {
  return await serverFetch(
    "/api/portfolio-service/strategies?includeDefault=true",
    { method: "GET" },
  );
}

export async function postStrategy(
  payload: StrategyCreate,
): Promise<Strategy | null> {
  return await serverFetch("/api/portfolio-service/strategies", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function patchStrategy(
  id: number,
  payload: StrategyUpdate,
): Promise<Strategy | null> {
  return await serverFetch(`/api/portfolio-service/strategies/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}
