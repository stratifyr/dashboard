import {serverFetch} from "@/lib/api/utils/serverFetch";
import {Portfolio, PortfolioCreate} from "@/lib/types/portfolio";

export async function getPortfolios(): Promise<Portfolio[]> {
  return await serverFetch("/api/portfolio-service/portfolios", {method: "GET"})
}

export async function getPortfolioByID(id: number): Promise<Portfolio> {
  return await serverFetch(`/api/portfolio-service/portfolios/${id}`, {method: "GET"})
}

export async function postPortfolio(payload: PortfolioCreate): Promise<Portfolio> {
  return await serverFetch("/api/portfolio-service/portfolios", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  })
}