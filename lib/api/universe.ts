import { serverFetch } from "@/lib/api/utils/serverFetch";
import { Universe, UniverseUpdate } from "@/lib/types/universe";

export async function getUniverseByPortfolioID(
  portfolioId: number,
): Promise<Universe | null> {
  return await serverFetch(
    `/api/portfolio-service/portfolios/${portfolioId}/universe`,
    {
      method: "GET",
    },
  );
}

export async function patchUniverse(
  id: number,
  payload: UniverseUpdate,
): Promise<Universe | null> {
  return await serverFetch(`/api/portfolio-service/universes/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}
