import { cache } from "react";

import { serverFetch } from "@/lib/api/utils/serverFetch";
import { Universe, UniverseUpdate } from "@/lib/types/universe";

export const getUniverseByPortfolioID = cache(
  async (portfolioId: number): Promise<Universe | null> => {
    return await serverFetch(`/portfolios/${portfolioId}/universe`, {
      method: "GET",
    });
  },
);

export async function patchUniverse(
  id: number,
  payload: UniverseUpdate,
): Promise<Universe | null> {
  return await serverFetch(`/universes/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}
