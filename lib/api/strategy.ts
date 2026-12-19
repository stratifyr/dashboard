import { serverFetch } from "@/lib/api/utils/serverFetch";
import { Strategy, StrategyUpdate } from "@/lib/types/strategy";

export async function getStrategyByPortfolioID(
  portfolioId: number,
): Promise<Strategy | null> {
  return await serverFetch(`/portfolios/${portfolioId}/strategy`, {
    method: "GET",
  });
}

export async function patchStrategy(
  id: number,
  payload: StrategyUpdate,
): Promise<Strategy | null> {
  return await serverFetch(`/strategies/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}
