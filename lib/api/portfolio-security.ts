import { serverFetch } from "@/lib/api/utils/serverFetch";
import {
  PortfolioSecurity,
  PortfolioSecurityCreate,
  PortfolioSecurityUpdate,
} from "@/lib/types/portfolio-security";

export async function postPortfolioSecurity(
  payload: PortfolioSecurityCreate,
): Promise<PortfolioSecurity | null> {
  return await serverFetch(`/api/portfolio-service/portfolio-securities`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function patchPortfolioSecurity(
  id: number,
  payload: PortfolioSecurityUpdate,
): Promise<PortfolioSecurity | null> {
  return await serverFetch(
    `/api/portfolio-service/portfolio-securities/${id}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );
}

export async function deletePortfolioSecurity(
  id: number,
): Promise<void | null> {
  return await serverFetch(
    `/api/portfolio-service/portfolio-securities/${id}`,
    {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
}
