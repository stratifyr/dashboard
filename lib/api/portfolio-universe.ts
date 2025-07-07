import { serverFetch } from "@/lib/api/utils/serverFetch";
import { PortfolioUniverse } from "@/lib/types/portfolio-universe";

export async function getPortfolioUniverse(
  id: number,
): Promise<PortfolioUniverse | null> {
  return await serverFetch(`/api/portfolio-service/portfolios/${id}/universe`, {
    method: "GET",
  });
}
